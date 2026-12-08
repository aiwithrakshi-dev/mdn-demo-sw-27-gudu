/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import bcrypt from "bcryptjs";
import { and, desc, eq } from "drizzle-orm";
import { Router, type Request } from "express";
import { z } from "zod";
import {
  alerts,
  consoleAuditLog,
  consoleSessions,
  consoleUsers,
  devices,
  hardwareSizes,
  heartbeats,
  installCodes,
  invites,
  licences,
  modelCatalog,
  orgs,
  outbox,
  passwordResets,
  releases,
  rollouts,
  rolloutTargets,
  signingKeys,
  sites,
  tickets,
  videos,
} from "../../drizzle/schema";
import { CREDIT } from "../../shared/credits";
import {
  SignedTelemetryEnvelopeSchema,
  TelemetryPayloadSchema,
} from "../../shared/telemetry";
import { getDb } from "../db";
import {
  decryptSecret,
  encryptSecret,
  generateEd25519KeyPair,
  randomTokenHex,
  sha256Hex,
  signCanonical,
  verifyCanonical,
} from "../lib/crypto";
import { ensureSeeded } from "../seed";
import {
  apiError,
  CONSOLE_COOKIE,
  type ConsoleAuthContext,
  getAuthCookieOptions,
  requireConsoleAuth,
  resolveConsoleAuth,
} from "./authMiddleware";

export const consoleRouter = Router();

function getAuth(req: Request): ConsoleAuthContext {
  return (req as Request & { consoleAuth: ConsoleAuthContext }).consoleAuth;
}

function isGuduStaff(role: string) {
  return role === "gudu_admin" || role === "gudu_support";
}

/* ========================= PUBLIC ENDPOINTS ========================= */

consoleRouter.get("/public/catalog", async (_req, res) => {
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const [models, sizes] = await Promise.all([
    db.select().from(modelCatalog),
    db.select().from(hardwareSizes),
  ]);
  return res.json({ models, hardwareSizes: sizes });
});

consoleRouter.get("/public/videos", async (_req, res) => {
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = await db.select().from(videos);
  return res.json({ videos: rows });
});

consoleRouter.get("/public/signing-keys", async (_req, res) => {
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const keys = await db
    .select({
      keyId: signingKeys.keyId,
      purpose: signingKeys.purpose,
      publicKeyPem: signingKeys.publicKeyPem,
      status: signingKeys.status,
      createdAt: signingKeys.createdAt,
    })
    .from(signingKeys);
  return res.json({ keys });
});

/* ========================= AUTHENTICATION ========================= */

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

consoleRouter.post("/auth/login", async (req, res) => {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) {
    return apiError(res, 400, "VALIDATION_ERROR", "Enter a valid email and password.");
  }

  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const email = parsed.data.email.trim().toLowerCase();
  const [user] = await db.select().from(consoleUsers).where(eq(consoleUsers.email, email)).limit(1);
  if (!user) {
    return apiError(res, 401, "INVALID_CREDENTIALS", "Incorrect email or password.");
  }

  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return apiError(
      res,
      423,
      "ACCOUNT_LOCKED",
      "Account temporarily locked after 5 failed attempts. Try again in 15 minutes."
    );
  }

  const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
  if (!ok) {
    const attempts = user.failedAttempts + 1;
    const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
    await db
      .update(consoleUsers)
      .set({ failedAttempts: attempts, lockedUntil })
      .where(eq(consoleUsers.id, user.id));
    if (lockedUntil) {
      return apiError(
        res,
        423,
        "ACCOUNT_LOCKED",
        "Account locked for 15 minutes after 5 consecutive failed sign-in attempts."
      );
    }
    return apiError(res, 401, "INVALID_CREDENTIALS", "Incorrect email or password.");
  }

  const rawToken = randomTokenHex(32);
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000);
  await db.insert(consoleSessions).values({
    userId: user.id,
    tokenHash: sha256Hex(rawToken),
    expiresAt,
  });
  await db
    .update(consoleUsers)
    .set({ failedAttempts: 0, lockedUntil: null, lastSignedIn: new Date() })
    .where(eq(consoleUsers.id, user.id));
  await db.insert(consoleAuditLog).values({
    orgId: user.orgId,
    actorEmail: user.email,
    action: "auth.signin",
    target: "console",
    detail: { role: user.role },
  });

  res.cookie(CONSOLE_COOKIE, rawToken, getAuthCookieOptions(req, 12 * 60 * 60 * 1000));
  return res.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, orgId: user.orgId },
  });
});

consoleRouter.post("/auth/logout", async (req, res) => {
  const token = req.cookies?.[CONSOLE_COOKIE];
  const db = await getDb();
  if (token && db) {
    await db.delete(consoleSessions).where(eq(consoleSessions.tokenHash, sha256Hex(token)));
  }
  res.clearCookie(CONSOLE_COOKIE, { path: "/" });
  return res.json({ ok: true });
});

consoleRouter.get("/auth/me", async (req, res) => {
  const auth = await resolveConsoleAuth(req);
  if (!auth) return res.json({ user: null });
  return res.json({
    user: {
      id: auth.user.id,
      email: auth.user.email,
      name: auth.user.name,
      role: auth.user.role,
      orgId: auth.user.orgId,
      stepUpValid: Boolean(auth.session.stepUpUntil && auth.session.stepUpUntil.getTime() > Date.now()),
    },
  });
});

consoleRouter.post("/auth/step-up", requireConsoleAuth(), async (req, res) => {
  const password = String(req.body?.password || "");
  const auth = getAuth(req);
  const ok = await bcrypt.compare(password, auth.user.passwordHash);
  if (!ok) {
    return apiError(res, 401, "INVALID_PASSWORD", "Password confirmation failed.");
  }
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const until = new Date(Date.now() + 10 * 60 * 1000);
  await db
    .update(consoleSessions)
    .set({ stepUpUntil: until })
    .where(eq(consoleSessions.id, auth.session.id));
  return res.json({ ok: true, stepUpUntil: until.toISOString() });
});

consoleRouter.post("/auth/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  if (!email) return apiError(res, 400, "VALIDATION_ERROR", "Email is required.");
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const token = randomTokenHex(24);
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);
  const resetLink = `/reset-password/${token}`;

  await db.insert(passwordResets).values({
    scope: "console",
    email,
    tokenHash: sha256Hex(token),
    expiresAt,
  });
  await db.insert(outbox).values({
    toEmail: email,
    subject: "Reset your Gudu Fleet Console password",
    bodyText: `Use this single-use link within 30 minutes: ${resetLink}\n\n${CREDIT.line}`,
    actionLink: resetLink,
  });

  return res.json({
    ok: true,
    demoLink: resetLink,
    notice: "Demo mode: this link would be emailed.",
  });
});

consoleRouter.post("/auth/reset-password", async (req, res) => {
  const schema = z.object({
    token: z.string().min(10),
    password: z.string().min(10).regex(/[A-Za-z]/).regex(/[0-9]/),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return apiError(res, 400, "VALIDATION_ERROR", "Password must be at least 10 characters with a letter and a number.");
  }
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [record] = await db
    .select()
    .from(passwordResets)
    .where(eq(passwordResets.tokenHash, sha256Hex(parsed.data.token)))
    .limit(1);

  if (!record || record.usedAt || record.expiresAt.getTime() < Date.now()) {
    return apiError(res, 400, "INVALID_TOKEN", "Reset link is invalid or expired.");
  }

  const hash = await bcrypt.hash(parsed.data.password, 10);
  await db
    .update(consoleUsers)
    .set({ passwordHash: hash, failedAttempts: 0, lockedUntil: null })
    .where(eq(consoleUsers.email, record.email));
  await db.update(passwordResets).set({ usedAt: new Date() }).where(eq(passwordResets.id, record.id));

  return res.json({ ok: true });
});

/* ========================= ALLOWLISTED TELEMETRY INGEST ========================= */

consoleRouter.post("/heartbeats", async (req, res) => {
  const parsed = SignedTelemetryEnvelopeSchema.safeParse(req.body);
  if (!parsed.success) {
    return apiError(
      res,
      400,
      "TELEMETRY_ALLOWLIST_REJECTED",
      "Telemetry payload rejected: only allowlisted numeric metrics and versions are accepted."
    );
  }
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [dev] = await db
    .select()
    .from(devices)
    .where(eq(devices.serial, parsed.data.box_serial))
    .limit(1);
  if (!dev) return apiError(res, 404, "DEVICE_NOT_FOUND", "Unknown box serial.");

  const valid = verifyCanonical(parsed.data.payload, parsed.data.signature, dev.publicKeyPem);
  if (!valid) {
    return apiError(res, 401, "INVALID_SIGNATURE", "Ed25519 box signature verification failed.");
  }

  await db.insert(heartbeats).values({
    deviceId: dev.id,
    orgId: dev.orgId,
    source: "online",
    payload: parsed.data.payload,
    signature: parsed.data.signature,
  });
  await db
    .update(devices)
    .set({
      version: parsed.data.payload.software_version,
      lastSeenAt: new Date(),
      healthState: dev.mode === "air_gapped" ? "air_gapped" : "healthy",
    })
    .where(eq(devices.id, dev.id));

  return res.json({ ok: true, accepted: true });
});

/* ========================= FLEET OVERVIEW & ORGS ========================= */

consoleRouter.get("/overview", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const allOrgs = isGuduStaff(user.role)
    ? await db.select().from(orgs)
    : user.orgId
      ? await db.select().from(orgs).where(eq(orgs.id, user.orgId))
      : [];

  const allDevices = isGuduStaff(user.role)
    ? await db.select().from(devices)
    : user.orgId
      ? await db.select().from(devices).where(eq(devices.orgId, user.orgId))
      : [];

  const allLicences = isGuduStaff(user.role)
    ? await db.select().from(licences)
    : user.orgId
      ? await db.select().from(licences).where(eq(licences.orgId, user.orgId))
      : [];

  const allAlerts = isGuduStaff(user.role)
    ? await db.select().from(alerts).orderBy(desc(alerts.createdAt)).limit(20)
    : user.orgId
      ? await db.select().from(alerts).where(eq(alerts.orgId, user.orgId)).orderBy(desc(alerts.createdAt)).limit(20)
      : [];

  const allTargets = isGuduStaff(user.role)
    ? await db.select().from(rolloutTargets)
    : user.orgId
      ? await db.select().from(rolloutTargets).where(eq(rolloutTargets.orgId, user.orgId))
      : [];

  const now = Date.now();
  const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
  const expiringLicences = allLicences.filter(l => l.validUntil.getTime() - now <= thirtyDaysMs).length;

  const orgMap = new Map(allOrgs.map(o => [o.id, o]));
  const licMap = new Map(allLicences.map(l => [l.deviceId, l]));

  return res.json({
    kpis: {
      totalBoxes: allDevices.length,
      healthyBoxes: allDevices.filter(d => d.healthState === "healthy").length,
      airGappedBoxes: allDevices.filter(d => d.mode === "air_gapped").length,
      updatesPending: allTargets.filter(t => t.status === "pending_approval").length,
      licencesExpiring: expiringLicences,
    },
    orgs: allOrgs,
    devices: allDevices.map(d => ({
      ...d,
      orgName: orgMap.get(d.orgId)?.name ?? "Unknown",
      licence: licMap.get(d.id)
        ? {
            licenceId: licMap.get(d.id)!.licenceId,
            tier: licMap.get(d.id)!.tier,
            seats: licMap.get(d.id)!.seats,
            validUntil: licMap.get(d.id)!.validUntil,
          }
        : null,
    })),
    alerts: allAlerts,
  });
});

consoleRouter.get("/orgs", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = isGuduStaff(user.role)
    ? await db.select().from(orgs)
    : user.orgId
      ? await db.select().from(orgs).where(eq(orgs.id, user.orgId))
      : [];
  const devs = isGuduStaff(user.role)
    ? await db.select().from(devices)
    : user.orgId
      ? await db.select().from(devices).where(eq(devices.orgId, user.orgId))
      : [];
  return res.json({
    orgs: rows.map(o => ({
      ...o,
      deviceCount: devs.filter(d => d.orgId === o.id).length,
    })),
  });
});

consoleRouter.get("/devices/:id", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [dev] = await db.select().from(devices).where(eq(devices.id, id)).limit(1);
  if (!dev) return apiError(res, 404, "NOT_FOUND", "Device not found.");
  if (!isGuduStaff(user.role) && dev.orgId !== user.orgId) {
    return apiError(res, 404, "NOT_FOUND", "Device not found.");
  }

  const [org] = await db.select().from(orgs).where(eq(orgs.id, dev.orgId)).limit(1);
  const [site] = await db.select().from(sites).where(eq(sites.id, dev.siteId)).limit(1);
  const [licence] = await db.select().from(licences).where(eq(licences.deviceId, dev.id)).orderBy(desc(licences.createdAt)).limit(1);
  const hbs = await db.select().from(heartbeats).where(eq(heartbeats.deviceId, dev.id)).orderBy(desc(heartbeats.receivedAt)).limit(30);
  const devTickets = await db.select().from(tickets).where(eq(tickets.deviceId, dev.id)).orderBy(desc(tickets.createdAt));
  const targets = await db.select().from(rolloutTargets).where(eq(rolloutTargets.deviceId, dev.id));

  return res.json({
    device: dev,
    org,
    site,
    licence,
    heartbeats: hbs.reverse(),
    tickets: devTickets,
    rolloutTargets: targets,
  });
});

consoleRouter.post("/devices/:id/status-file", requireConsoleAuth(["gudu_admin", "gudu_support", "customer_it_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [dev] = await db.select().from(devices).where(eq(devices.id, id)).limit(1);
  if (!dev || (!isGuduStaff(user.role) && dev.orgId !== user.orgId)) {
    return apiError(res, 404, "NOT_FOUND", "Device not found.");
  }

  const parsed = TelemetryPayloadSchema.safeParse(req.body?.payload);
  if (!parsed.success) {
    return apiError(res, 400, "ALLOWLIST_VIOLATION", "Status file contains disallowed or invalid fields.");
  }

  await db.insert(heartbeats).values({
    deviceId: dev.id,
    orgId: dev.orgId,
    source: "status_file",
    payload: parsed.data,
    signature: String(req.body?.signature || "uploaded-status-file"),
  });
  await db
    .update(devices)
    .set({ version: parsed.data.software_version, lastSeenAt: new Date() })
    .where(eq(devices.id, dev.id));
  await db.insert(consoleAuditLog).values({
    orgId: dev.orgId,
    actorEmail: user.email,
    action: "device.status_file_imported",
    target: dev.serial,
    detail: { version: parsed.data.software_version },
  });

  return res.json({ ok: true, version: parsed.data.software_version });
});

/* ========================= RELEASES, SIGNING & ROLLOUTS ========================= */

consoleRouter.get("/releases", requireConsoleAuth(), async (_req, res) => {
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = await db.select().from(releases).orderBy(desc(releases.createdAt));
  return res.json({ releases: rows });
});

consoleRouter.post("/releases", requireConsoleAuth(["gudu_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const schema = z.object({
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    minFromVersion: z.string().regex(/^\d+\.\d+\.\d+$/),
    notesMd: z.string().min(5),
    configChanges: z.record(z.string(), z.unknown()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return apiError(res, 400, "VALIDATION_ERROR", "Provide semantic version, minFromVersion, and release notes.");
  }

  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [activeKey] = await db
    .select()
    .from(signingKeys)
    .where(and(eq(signingKeys.purpose, "release"), eq(signingKeys.status, "active")))
    .limit(1);
  if (!activeKey) return apiError(res, 500, "NO_ACTIVE_KEY", "No active release signing key.");

  const privateKeyPem = decryptSecret(activeKey.encryptedPrivateKey);
  const configChanges = parsed.data.configChanges ?? { release_tag: parsed.data.version };
  const manifest = {
    version: parsed.data.version,
    min_from_version: parsed.data.minFromVersion,
    released_at: new Date().toISOString(),
    key_id: activeKey.keyId,
    files: [
      { path: "box-engine.tar.zst", sha256: sha256Hex(`engine-${parsed.data.version}`), size_bytes: 18400000 },
      { path: "config.patch.json", sha256: sha256Hex(JSON.stringify(configChanges)), size_bytes: 1024 },
    ],
    migrations: [`001_release_${parsed.data.version.replace(/\./g, "_")}.sql`],
    config_changes: configChanges,
    model_catalog_changes: [],
    notes_summary: parsed.data.notesMd,
  };
  const signature = signCanonical(manifest, privateKeyPem);

  const [ins] = await db.insert(releases).values({
    version: parsed.data.version,
    minFromVersion: parsed.data.minFromVersion,
    notesMd: parsed.data.notesMd,
    manifest,
    signature,
    keyId: activeKey.keyId,
    sizeBytes: 25100000,
  });

  await db.insert(consoleAuditLog).values({
    orgId: null,
    actorEmail: user.email,
    action: "release.signed",
    target: `version ${parsed.data.version}`,
    detail: { key_id: activeKey.keyId },
  });

  return res.status(201).json({ id: Number(ins.insertId), version: parsed.data.version, keyId: activeKey.keyId, signature });
});

consoleRouter.get("/releases/:id/bundle", requireConsoleAuth(), async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const [rel] = await db.select().from(releases).where(eq(releases.id, id)).limit(1);
  if (!rel) return apiError(res, 404, "NOT_FOUND", "Release not found.");

  return res.json({
    manifest: rel.manifest,
    signature: rel.signature,
  });
});

consoleRouter.get("/rollouts", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const allRollouts = await db.select().from(rollouts).orderBy(desc(rollouts.createdAt));
  const allReleases = await db.select().from(releases);
  const allDevices = isGuduStaff(user.role)
    ? await db.select().from(devices)
    : user.orgId
      ? await db.select().from(devices).where(eq(devices.orgId, user.orgId))
      : [];
  const allTargets = isGuduStaff(user.role)
    ? await db.select().from(rolloutTargets)
    : user.orgId
      ? await db.select().from(rolloutTargets).where(eq(rolloutTargets.orgId, user.orgId))
      : [];
  const codes = await db.select().from(installCodes).orderBy(desc(installCodes.createdAt));

  const relMap = new Map(allReleases.map(r => [r.id, r]));
  const devMap = new Map(allDevices.map(d => [d.id, d]));

  return res.json({
    rollouts: allRollouts.map(ro => ({
      ...ro,
      release: relMap.get(ro.releaseId) ?? null,
      targets: allTargets
        .filter(t => t.rolloutId === ro.id && devMap.has(t.deviceId))
        .map(t => ({
          ...t,
          device: devMap.get(t.deviceId),
        })),
    })),
    installCodes: codes.filter(c => devMap.has(c.deviceId)).map(c => ({
      ...c,
      deviceSerial: devMap.get(c.deviceId)?.serial,
      releaseVersion: relMap.get(c.releaseId)?.version,
    })),
  });
});

consoleRouter.post("/rollouts/targets/:id/approve", requireConsoleAuth(["customer_it_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [target] = await db.select().from(rolloutTargets).where(eq(rolloutTargets.id, id)).limit(1);
  if (!target || target.orgId !== user.orgId) {
    return apiError(res, 404, "NOT_FOUND", "Rollout target not found.");
  }

  await db
    .update(rolloutTargets)
    .set({
      status: "approved",
      approvedByEmail: user.email,
      resultMessage: `Maintenance window approved by ${user.email}. Box may download and verify signed bundle.`,
    })
    .where(eq(rolloutTargets.id, id));

  await db.insert(consoleAuditLog).values({
    orgId: user.orgId,
    actorEmail: user.email,
    action: "rollout.window_approved",
    target: `target:${id}`,
    detail: { deviceId: target.deviceId },
  });

  return res.json({ ok: true });
});

consoleRouter.post("/rollouts/install-codes", requireConsoleAuth(["gudu_admin", "customer_it_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const deviceId = Number(req.body?.deviceId);
  const releaseId = Number(req.body?.releaseId);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [dev] = await db.select().from(devices).where(eq(devices.id, deviceId)).limit(1);
  if (!dev || (!isGuduStaff(user.role) && dev.orgId !== user.orgId)) {
    return apiError(res, 404, "NOT_FOUND", "Device not found.");
  }

  const codeDisplay = `GUDU-${Math.floor(1000 + Math.random() * 9000)}-${randomTokenHex(2).toUpperCase()}`;
  await db.insert(installCodes).values({
    deviceId,
    releaseId,
    codeDisplay,
    codeHash: sha256Hex(codeDisplay),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  return res.status(201).json({ codeDisplay });
});

/* ========================= LICENCES, TICKETS, ALERTS, KEYS ========================= */

consoleRouter.get("/licences", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const rows = isGuduStaff(user.role)
    ? await db.select().from(licences).orderBy(desc(licences.createdAt))
    : user.orgId
      ? await db.select().from(licences).where(eq(licences.orgId, user.orgId)).orderBy(desc(licences.createdAt))
      : [];
  const allOrgs = await db.select().from(orgs);
  const allDevs = await db.select().from(devices);
  const orgMap = new Map(allOrgs.map(o => [o.id, o.name]));
  const devMap = new Map(allDevs.map(d => [d.id, d.serial]));

  return res.json({
    licences: rows.map(l => ({
      ...l,
      orgName: orgMap.get(l.orgId) ?? "Unknown",
      deviceSerial: devMap.get(l.deviceId) ?? "Unknown",
    })),
  });
});

consoleRouter.post("/licences", requireConsoleAuth(["gudu_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const schema = z.object({
    deviceId: z.number().int().positive(),
    tier: z.enum(["branch", "institution", "enterprise"]),
    seats: z.number().int().positive().max(10000),
    validDays: z.number().int().min(7).max(1095).default(365),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return apiError(res, 400, "VALIDATION_ERROR", "Invalid licence parameters.");

  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const [dev] = await db.select().from(devices).where(eq(devices.id, parsed.data.deviceId)).limit(1);
  if (!dev) return apiError(res, 404, "NOT_FOUND", "Device not found.");
  const [org] = await db.select().from(orgs).where(eq(orgs.id, dev.orgId)).limit(1);

  const [licKey] = await db
    .select()
    .from(signingKeys)
    .where(and(eq(signingKeys.purpose, "licence"), eq(signingKeys.status, "active")))
    .limit(1);
  if (!licKey) return apiError(res, 500, "NO_ACTIVE_KEY", "No active licence signing key.");

  const licenceId = `LIC-${dev.serial.replace("GUDU-", "")}-${Date.now().toString().slice(-4)}`;
  const validFrom = new Date();
  const validUntil = new Date(Date.now() + parsed.data.validDays * 24 * 60 * 60 * 1000);
  const payload = {
    licence_id: licenceId,
    org_name: org?.name ?? "Customer",
    box_serial: dev.serial,
    tier: parsed.data.tier,
    seats: parsed.data.seats,
    features: ["hybrid_search", "kannada_ocr", "hash_audit", "signed_updates", "encrypted_backups"],
    valid_from: validFrom.toISOString(),
    valid_until: validUntil.toISOString(),
    key_id: licKey.keyId,
    demo_notice: "Demo licences, no billing",
  };
  const signature = signCanonical(payload, decryptSecret(licKey.encryptedPrivateKey));
  const signedFile = JSON.stringify({ payload, signature }, null, 2);

  await db.insert(licences).values({
    licenceId,
    orgId: dev.orgId,
    deviceId: dev.id,
    tier: parsed.data.tier,
    seats: parsed.data.seats,
    features: payload.features,
    validFrom,
    validUntil,
    keyId: licKey.keyId,
    signedFile,
  });

  await db.insert(consoleAuditLog).values({
    orgId: dev.orgId,
    actorEmail: user.email,
    action: "licence.issued",
    target: licenceId,
    detail: { deviceSerial: dev.serial, seats: parsed.data.seats },
  });

  return res.status(201).json({ licenceId, signedFile });
});

consoleRouter.get("/tickets", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = isGuduStaff(user.role)
    ? await db.select().from(tickets).orderBy(desc(tickets.createdAt))
    : user.orgId
      ? await db.select().from(tickets).where(eq(tickets.orgId, user.orgId)).orderBy(desc(tickets.createdAt))
      : [];
  return res.json({ tickets: rows });
});

consoleRouter.post("/tickets", requireConsoleAuth(["gudu_admin", "gudu_support", "customer_it_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const schema = z.object({
    title: z.string().min(4).max(200),
    description: z.string().min(6),
    priority: z.enum(["low", "normal", "high"]).default("normal"),
    deviceId: z.number().int().optional(),
    diagnosticPayload: z.record(z.string(), z.unknown()).nullable().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return apiError(res, 400, "VALIDATION_ERROR", "Title and description are required.");

  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  const orgId = user.orgId ?? 1;
  const [ins] = await db.insert(tickets).values({
    orgId,
    deviceId: parsed.data.deviceId ?? null,
    title: parsed.data.title,
    description: parsed.data.description,
    priority: parsed.data.priority,
    createdByEmail: user.email,
    diagnosticPayload: parsed.data.diagnosticPayload ?? null,
  });

  return res.status(201).json({ id: Number(ins.insertId) });
});

consoleRouter.get("/alerts", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = isGuduStaff(user.role)
    ? await db.select().from(alerts).orderBy(desc(alerts.createdAt))
    : user.orgId
      ? await db.select().from(alerts).where(eq(alerts.orgId, user.orgId)).orderBy(desc(alerts.createdAt))
      : [];
  return res.json({ alerts: rows });
});

consoleRouter.post("/alerts/:id/ack", requireConsoleAuth(["gudu_admin", "gudu_support", "customer_it_admin"]), async (req, res) => {
  const id = Number(req.params.id);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  await db.update(alerts).set({ acknowledgedAt: new Date() }).where(eq(alerts.id, id));
  return res.json({ ok: true });
});

consoleRouter.get("/keys", requireConsoleAuth(["gudu_admin"]), async (_req, res) => {
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = await db
    .select({
      id: signingKeys.id,
      keyId: signingKeys.keyId,
      purpose: signingKeys.purpose,
      publicKeyPem: signingKeys.publicKeyPem,
      status: signingKeys.status,
      rotatedAt: signingKeys.rotatedAt,
      createdAt: signingKeys.createdAt,
    })
    .from(signingKeys)
    .orderBy(desc(signingKeys.createdAt));
  return res.json({ keys: rows });
});

consoleRouter.post("/keys/rotate", requireConsoleAuth(["gudu_admin"]), async (req, res) => {
  const { user } = getAuth(req);
  const purpose = req.body?.purpose === "licence" ? "licence" : "release";
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");

  await db
    .update(signingKeys)
    .set({ status: "rotated", rotatedAt: new Date() })
    .where(and(eq(signingKeys.purpose, purpose), eq(signingKeys.status, "active")));

  const kp = generateEd25519KeyPair();
  const keyId = `GUDU-${purpose === "release" ? "REL" : "LIC"}-${new Date().getFullYear()}-${randomTokenHex(2).toUpperCase()}`;

  await db.insert(signingKeys).values({
    keyId,
    purpose,
    publicKeyPem: kp.publicKeyPem,
    encryptedPrivateKey: encryptSecret(kp.privateKeyPem),
    status: "active",
  });

  await db.insert(consoleAuditLog).values({
    orgId: null,
    actorEmail: user.email,
    action: "signing_key.rotated",
    target: keyId,
    detail: { purpose },
  });

  return res.status(201).json({ keyId, publicKeyPem: kp.publicKeyPem });
});

consoleRouter.get("/activity", requireConsoleAuth(), async (req, res) => {
  const { user } = getAuth(req);
  const db = await getDb();
  if (!db) return apiError(res, 503, "DB_UNAVAILABLE", "Database unavailable");
  const rows = isGuduStaff(user.role)
    ? await db.select().from(consoleAuditLog).orderBy(desc(consoleAuditLog.createdAt)).limit(50)
    : user.orgId
      ? await db.select().from(consoleAuditLog).where(eq(consoleAuditLog.orgId, user.orgId)).orderBy(desc(consoleAuditLog.createdAt)).limit(50)
      : [];
  const emails = await db.select().from(outbox).orderBy(desc(outbox.createdAt)).limit(20);
  return res.json({ activity: rows, outbox: emails });
});

consoleRouter.post("/admin/reset-demo", requireConsoleAuth(["gudu_admin"]), async (_req, res) => {
  await ensureSeeded(true);
  return res.json({ ok: true, message: "Demo fleet and virtual boxes reset cleanly." });
});
