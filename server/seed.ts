/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import {
  alerts,
  appliedUpdates,
  backups,
  boxAudit,
  boxes,
  boxUsers,
  chats,
  chunks,
  collectionGrants,
  collections,
  consoleAuditLog,
  consoleUsers,
  devices,
  documents,
  groupMembers,
  groups,
  hardwareSizes,
  heartbeats,
  installCodes,
  installedModels,
  licences,
  messages,
  modelCatalog,
  orgs,
  promptTemplates,
  releases,
  rollouts,
  rolloutTargets,
  signingKeys,
  sites,
  telemetryLog,
  tickets,
} from "../drizzle/schema";
import { getDb } from "./db";
import { appendBoxAudit } from "./lib/audit";
import {
  encryptSecret,
  generateEd25519KeyPair,
  sha256Hex,
  signCanonical,
} from "./lib/crypto";
import { computeLocalEmbedding } from "./lib/embeddings";

const DEMO_PASSWORD = "Demo@12345";

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}
function daysFromNow(n: number): Date {
  return new Date(Date.now() + n * 24 * 60 * 60 * 1000);
}

export async function ensureSeeded(forceReset = false): Promise<{ seeded: boolean; message: string }> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (!forceReset) {
    const existingOrgs = await db.select({ id: orgs.id }).from(orgs).limit(1);
    if (existingOrgs.length > 0) {
      return { seeded: false, message: "Database already seeded" };
    }
  } else {
    // Clear demo tables in safe order
    for (const table of [
      messages, chats, chunks, documents, collectionGrants, collections,
      groupMembers, groups, promptTemplates, installedModels, boxAudit,
      telemetryLog, backups, appliedUpdates, boxUsers, boxes,
      installCodes, rolloutTargets, rollouts, releases, licences,
      heartbeats, alerts, tickets, devices, sites, consoleUsers,
      orgs, signingKeys, hardwareSizes, modelCatalog, consoleAuditLog,
    ]) {
      await db.delete(table);
    }
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // 1. Ed25519 Signing Keys (Release & Licence)
  const releaseKey = generateEd25519KeyPair();
  const licenceKey = generateEd25519KeyPair();
  const releaseKeyId = "GUDU-REL-2026-01";
  const licenceKeyId = "GUDU-LIC-2026-01";

  await db.insert(signingKeys).values([
    {
      keyId: releaseKeyId,
      purpose: "release",
      publicKeyPem: releaseKey.publicKeyPem,
      encryptedPrivateKey: encryptSecret(releaseKey.privateKeyPem),
      status: "active",
    },
    {
      keyId: licenceKeyId,
      purpose: "licence",
      publicKeyPem: licenceKey.publicKeyPem,
      encryptedPrivateKey: encryptSecret(licenceKey.privateKeyPem),
      status: "active",
    },
  ]);

  // 2. Hardware Sizes & Open-Weight Model Catalogue
  await db.insert(hardwareSizes).values([
    {
      code: "GUDU-MINI",
      name: "Gudu Branch Compact (Example)",
      cpuSpec: "8-core x86_64 Server CPU",
      ramGb: 64,
      gpuSpec: "1 × 24 GB VRAM Accelerator",
      vramGb: 24,
      storageSpec: "2 × 2 TB NVMe RAID-1 (LUKS)",
      recommendedSeats: "Up to 40 staff",
      notes: "Quiet desktop chassis for co-operative bank branches and law chambers.",
    },
    {
      code: "GUDU-OFFICE",
      name: "Gudu Institution 2U (Example)",
      cpuSpec: "16-core x86_64 Server CPU",
      ramGb: 128,
      gpuSpec: "2 × 24 GB VRAM Accelerators (48 GB)",
      vramGb: 48,
      storageSpec: "4 × 4 TB NVMe RAID-10 (LUKS)",
      recommendedSeats: "Up to 200 staff",
      notes: "Rack-mount server for district bank headquarters and multi-speciality hospitals.",
    },
    {
      code: "GUDU-RACK",
      name: "Gudu Enterprise Rack (Example)",
      cpuSpec: "32-core Dual-Socket CPU",
      ramGb: 256,
      gpuSpec: "2 × 80 GB VRAM Accelerators (160 GB)",
      vramGb: 160,
      storageSpec: "8 × 4 TB Enterprise NVMe",
      recommendedSeats: "200–1,000 staff",
      notes: "High-concurrency serving for large regional banks and defence manufacturing plants.",
    },
  ]);

  await db.insert(modelCatalog).values([
    {
      slug: "sarvam-30b",
      name: "Sarvam-30B",
      maker: "Sarvam AI",
      role: "chat",
      paramsLabel: "30B",
      licenceName: "Apache 2.0",
      licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0",
      languages: ["English", "Kannada", "Hindi", "Tamil", "Telugu", "Marathi"],
      contextLength: 32768,
      minVramGb: 24,
      servingNotes: "Built for Indian languages; strong Kannada and Hindi circular comprehension via Ollama or vLLM.",
    },
    {
      slug: "sarvam-105b",
      name: "Sarvam-105B",
      maker: "Sarvam AI",
      role: "chat",
      paramsLabel: "105B",
      licenceName: "Apache 2.0",
      licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0",
      languages: ["English", "Kannada", "Hindi", "10+ Indian languages"],
      contextLength: 65536,
      minVramGb: 80,
      servingNotes: "High-accuracy long-policy reasoning for Enterprise Rack boxes running vLLM.",
    },
    {
      slug: "gpt-oss-20b",
      name: "gpt-oss-20b",
      maker: "OpenAI (Open-Weight)",
      role: "chat",
      paramsLabel: "20B",
      licenceName: "Apache 2.0",
      licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0",
      languages: ["English", "Hindi", "Kannada"],
      contextLength: 131072,
      minVramGb: 16,
      servingNotes: "Fast grounded citation adherence on single-GPU branch boxes.",
    },
    {
      slug: "gpt-oss-120b",
      name: "gpt-oss-120b",
      maker: "OpenAI (Open-Weight)",
      role: "chat",
      paramsLabel: "120B",
      licenceName: "Apache 2.0",
      licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0",
      languages: ["English", "Hindi", "Kannada"],
      contextLength: 131072,
      minVramGb: 80,
      servingNotes: "Multi-document legal and compliance synthesis for large deployments.",
    },
    {
      slug: "qwen3.6-35b-a3b",
      name: "Qwen3.6-35B-A3B",
      maker: "Alibaba Qwen Team",
      role: "chat",
      paramsLabel: "35B MoE (3B active)",
      licenceName: "Apache 2.0",
      licenceUrl: "https://www.apache.org/licenses/LICENSE-2.0",
      languages: ["English", "Hindi", "Kannada", "Multilingual"],
      contextLength: 131072,
      minVramGb: 24,
      servingNotes: "Mixture-of-Experts efficiency with low latency on 24 GB VRAM servers.",
    },
    {
      slug: "gemma-4",
      name: "Gemma 4",
      maker: "Google DeepMind",
      role: "chat",
      paramsLabel: "27B",
      licenceName: "Gemma Terms of Use",
      licenceUrl: "https://ai.google.dev/gemma/terms",
      languages: ["English", "Hindi", "Kannada"],
      contextLength: 131072,
      minVramGb: 24,
      servingNotes: "Requires explicit Gemma licence acceptance by the box admin before enabling.",
    },
    {
      slug: "llama-4-scout",
      name: "Llama 4 Scout",
      maker: "Meta",
      role: "chat",
      paramsLabel: "109B MoE (17B active)",
      licenceName: "Llama 4 Community License",
      licenceUrl: "https://www.llama.com/llama4/license/",
      languages: ["English", "Hindi", "Multilingual"],
      contextLength: 131072,
      minVramGb: 48,
      servingNotes: "Long-context policy comparison; requires accepting Llama 4 Community License.",
    },
    {
      slug: "bge-m3",
      name: "BGE-M3 Multilingual",
      maker: "BAAI",
      role: "embedding",
      paramsLabel: "568M",
      licenceName: "MIT",
      licenceUrl: "https://opensource.org/licenses/MIT",
      languages: ["English", "Kannada", "Hindi", "100+ languages"],
      contextLength: 8192,
      minVramGb: 2,
      servingNotes: "Default local embedding model for dense + lexical retrieval across English, Kannada, and Hindi.",
    },
  ]);

  // 3. Five Fictional Organisations & Sites
  const orgRecords = [
    { slug: "hdccb", name: "Hassan District Co-operative Bank (demo)", sector: "Co-operative Banking", city: "Hassan, Karnataka", contactName: "Raghavendra Rao", contactEmail: "it@hdccb.demo" },
    { slug: "mysuru-care", name: "Mysuru Care Hospital (demo)", sector: "Healthcare", city: "Mysuru, Karnataka", contactName: "Dr. Kavitha Hegde", contactEmail: "it@mysurucare.demo" },
    { slug: "kumar-law", name: "Kumar & Associates, Advocates (demo)", sector: "Legal Practice", city: "Bengaluru, Karnataka", contactName: "Srinivas Kumar", contactEmail: "admin@kumarlaw.demo" },
    { slug: "shakti-precision", name: "Shakti Precision Components (demo)", sector: "Defence Manufacturing", city: "Belagavi, Karnataka", contactName: "Prakash Kulkarni", contactEmail: "sec@shaktiprecision.demo" },
    { slug: "udupi-coop", name: "Udupi Town Co-operative Society (demo)", sector: "Co-operative Credit", city: "Udupi, Karnataka", contactName: "Meenakshi Shetty", contactEmail: "it@udupicoop.demo" },
  ];

  const orgIds: Record<string, number> = {};
  for (const o of orgRecords) {
    const [res] = await db.insert(orgs).values(o);
    orgIds[o.slug] = Number(res.insertId);
  }

  const siteData = [
    { key: "hdccb-hq", orgId: orgIds["hdccb"], name: "Hassan Head Office", city: "Hassan", connectivity: "connected" as const },
    { key: "hdccb-dr", orgId: orgIds["hdccb"], name: "Channarayapatna DR Vault", city: "Channarayapatna", connectivity: "air_gapped" as const },
    { key: "mysuru-care", orgId: orgIds["mysuru-care"], name: "Mysuru Main Campus", city: "Mysuru", connectivity: "connected" as const },
    { key: "kumar-law", orgId: orgIds["kumar-law"], name: "High Court Chambers", city: "Bengaluru", connectivity: "air_gapped" as const },
    { key: "shakti-plant", orgId: orgIds["shakti-precision"], name: "Belagavi Assembly Unit", city: "Belagavi", connectivity: "air_gapped" as const },
    { key: "udupi-hq", orgId: orgIds["udupi-coop"], name: "Udupi Central Office", city: "Udupi", connectivity: "connected" as const },
  ];

  const siteIds: Record<string, number> = {};
  for (const s of siteData) {
    const [res] = await db.insert(sites).values({
      orgId: s.orgId,
      name: s.name,
      city: s.city,
      connectivity: s.connectivity,
    });
    siteIds[s.key] = Number(res.insertId);
  }

  // 4. Console Users (Section 8 demo accounts)
  await db.insert(consoleUsers).values([
    { orgId: null, email: "ops@gudu.demo", name: "Ananya Deshpande", passwordHash, role: "gudu_admin" },
    { orgId: null, email: "support@gudu.demo", name: "Karthik Nair", passwordHash, role: "gudu_support" },
    { orgId: orgIds["hdccb"], email: "it@hdccb.demo", name: "Raghavendra Rao", passwordHash, role: "customer_it_admin" },
    { orgId: orgIds["hdccb"], email: "viewer@hdccb.demo", name: "Sujatha Bhat", passwordHash, role: "customer_viewer" },
  ]);

  // 5. Devices + Box Keypairs + Licences
  const deviceConfigs = [
    {
      serial: "GUDU-HDCCB-01",
      label: "Hassan Bank HQ Box",
      orgId: orgIds["hdccb"],
      orgName: "Hassan District Co-operative Bank (demo)",
      siteId: siteIds["hdccb-hq"],
      boxSlug: "hdccb-hq",
      hardwareSizeCode: "GUDU-OFFICE",
      mode: "connected" as const,
      version: "1.6.2",
      ring: "canary" as const,
      healthState: "healthy" as const,
      tier: "institution" as const,
      seats: 60,
      validUntil: daysFromNow(280),
      docsCount: 18,
      usersCount: 28,
    },
    {
      serial: "GUDU-HDCCB-DR",
      label: "Hassan Bank DR Vault (Air-gapped)",
      orgId: orgIds["hdccb"],
      orgName: "Hassan District Co-operative Bank (demo)",
      siteId: siteIds["hdccb-dr"],
      boxSlug: null,
      hardwareSizeCode: "GUDU-MINI",
      mode: "air_gapped" as const,
      version: "1.6.2",
      ring: "general" as const,
      healthState: "air_gapped" as const,
      tier: "branch" as const,
      seats: 20,
      validUntil: daysFromNow(280),
      docsCount: 18,
      usersCount: 8,
    },
    {
      serial: "GUDU-MCARE-01",
      label: "Mysuru Care Hospital Box",
      orgId: orgIds["mysuru-care"],
      orgName: "Mysuru Care Hospital (demo)",
      siteId: siteIds["mysuru-care"],
      boxSlug: "mysuru-care",
      hardwareSizeCode: "GUDU-OFFICE",
      mode: "connected" as const,
      version: "1.6.3",
      ring: "canary" as const,
      healthState: "healthy" as const,
      tier: "institution" as const,
      seats: 120,
      validUntil: daysFromNow(310),
      docsCount: 10,
      usersCount: 42,
    },
    {
      serial: "GUDU-KUMAR-01",
      label: "Kumar & Associates Chambers",
      orgId: orgIds["kumar-law"],
      orgName: "Kumar & Associates, Advocates (demo)",
      siteId: siteIds["kumar-law"],
      boxSlug: null,
      hardwareSizeCode: "GUDU-MINI",
      mode: "air_gapped" as const,
      version: "1.6.2",
      ring: "general" as const,
      healthState: "air_gapped" as const,
      tier: "branch" as const,
      seats: 25,
      validUntil: daysFromNow(195),
      docsCount: 86,
      usersCount: 14,
    },
    {
      serial: "GUDU-SHAKTI-01",
      label: "Shakti Precision Secure Cell",
      orgId: orgIds["shakti-precision"],
      orgName: "Shakti Precision Components (demo)",
      siteId: siteIds["shakti-plant"],
      boxSlug: null,
      hardwareSizeCode: "GUDU-RACK",
      mode: "air_gapped" as const,
      version: "1.6.2",
      ring: "general" as const,
      healthState: "air_gapped" as const,
      tier: "enterprise" as const,
      seats: 150,
      validUntil: daysFromNow(340),
      docsCount: 214,
      usersCount: 64,
    },
    {
      serial: "GUDU-UDUPI-01",
      label: "Udupi Society Central Box",
      orgId: orgIds["udupi-coop"],
      orgName: "Udupi Town Co-operative Society (demo)",
      siteId: siteIds["udupi-hq"],
      boxSlug: null,
      hardwareSizeCode: "GUDU-MINI",
      mode: "connected" as const,
      version: "1.5.0",
      ring: "general" as const,
      healthState: "degraded" as const,
      tier: "branch" as const,
      seats: 30,
      validUntil: daysFromNow(12), // Expiring in 12 days per Section 8
      docsCount: 54,
      usersCount: 19,
    },
  ];

  const deviceIds: Record<string, number> = {};
  const deviceKeys: Record<string, { publicKeyPem: string; privateKeyPem: string }> = {};
  const deviceLicences: Record<string, string> = {};

  for (const d of deviceConfigs) {
    const kp = generateEd25519KeyPair();
    deviceKeys[d.serial] = kp;

    const [devRes] = await db.insert(devices).values({
      orgId: d.orgId,
      siteId: d.siteId,
      serial: d.serial,
      label: d.label,
      boxSlug: d.boxSlug,
      hardwareSizeCode: d.hardwareSizeCode,
      mode: d.mode,
      publicKeyPem: kp.publicKeyPem,
      version: d.version,
      ring: d.ring,
      healthState: d.healthState,
      lastSeenAt: d.mode === "connected" ? new Date(Date.now() - 18 * 60 * 1000) : daysAgo(2),
    });
    const devId = Number(devRes.insertId);
    deviceIds[d.serial] = devId;

    const licenceId = `LIC-${d.serial.replace("GUDU-", "")}-2026`;
    const licPayload = {
      licence_id: licenceId,
      org_name: d.orgName,
      box_serial: d.serial,
      tier: d.tier,
      seats: d.seats,
      features: ["hybrid_search", "kannada_ocr", "hash_audit", "signed_updates", "encrypted_backups"],
      valid_from: daysAgo(90).toISOString(),
      valid_until: d.validUntil.toISOString(),
      key_id: licenceKeyId,
      demo_notice: "Demo licences, no billing",
    };
    const licSig = signCanonical(licPayload, licenceKey.privateKeyPem);
    const signedFile = JSON.stringify({ payload: licPayload, signature: licSig }, null, 2);
    deviceLicences[d.serial] = signedFile;

    await db.insert(licences).values({
      licenceId,
      orgId: d.orgId,
      deviceId: devId,
      tier: d.tier,
      seats: d.seats,
      features: licPayload.features,
      validFrom: daysAgo(90),
      validUntil: d.validUntil,
      keyId: licenceKeyId,
      signedFile,
    });

    // Seed 14 representative heartbeats across 90 days (allowlist-compliant only)
    const hbRows = [];
    for (let i = 14; i >= 0; i--) {
      const recDate = daysAgo(i * 6);
      const hbPayload = {
        schema_version: 1,
        box_serial: d.serial,
        software_version: d.version,
        recorded_at: recDate.toISOString(),
        uptime_seconds: (15 - i) * 86400 + 4200,
        cpu_pct: Number((22 + ((devId * 7 + i * 3) % 28)).toFixed(1)),
        memory_pct: Number((54 + ((devId * 5 + i * 2) % 20)).toFixed(1)),
        disk_pct: Number((34 + ((devId * 4 + i) % 18)).toFixed(1)),
        gpu_pct: d.hardwareSizeCode === "GUDU-MINI" ? 31.5 : 44.2,
        ingest_queue_depth: 0,
        documents_count: d.docsCount,
        users_count: d.usersCount,
        questions_today: 28 + ((devId * 11 + i * 5) % 60),
        error_counts: d.healthState === "degraded" ? { OCR_RETRY: 2 } : {},
        last_backup_at: daysAgo(1).toISOString(),
        licence_id: licenceId,
      };
      hbRows.push({
        deviceId: devId,
        orgId: d.orgId,
        source: d.mode === "connected" ? ("online" as const) : ("status_file" as const),
        payload: hbPayload,
        signature: signCanonical(hbPayload, kp.privateKeyPem),
        receivedAt: recDate,
      });
    }
    await db.insert(heartbeats).values(hbRows);
  }

  // 6. Signed Releases 1.4.0 to 1.6.3 + Rollouts
  const releaseDefs = [
    {
      version: "1.4.0",
      minFromVersion: "1.3.0",
      notesMd: "Initial Kannada & Hindi 300 DPI OCR pipeline and hash-chained audit export.",
      configChanges: { ocr_dpi: 300, audit_export_pdf: true },
      modelChanges: ["Added Sarvam-30B to catalogue"],
      sizeBytes: 18420000,
      createdAt: daysAgo(75),
    },
    {
      version: "1.5.0",
      minFromVersion: "1.4.0",
      notesMd: "Reciprocal Rank Fusion hybrid search and superseded document version filters.",
      configChanges: { hybrid_rrf_k: 60, include_old_versions_default: false },
      modelChanges: ["Added Qwen3.6-35B-A3B and BGE-M3"],
      sizeBytes: 21540000,
      createdAt: daysAgo(45),
    },
    {
      version: "1.6.2",
      minFromVersion: "1.5.0",
      notesMd: "Strict citation verifier, offline licence grace mode, and AES-256-GCM backup integrity checks.",
      configChanges: { citation_strict_check: true, backup_cipher: "aes-256-gcm" },
      modelChanges: ["Added gpt-oss-20b and Gemma 4"],
      sizeBytes: 24110000,
      createdAt: daysAgo(18),
    },
    {
      version: "1.6.3",
      minFromVersion: "1.6.2",
      notesMd: "Improved Kannada circular table extraction, faster cold-start health check, and Sarvam-105B prompt template.",
      configChanges: { table_extract_v2: true, health_check_timeout_ms: 8000 },
      modelChanges: ["Added Sarvam-105B and Llama 4 Scout templates"],
      sizeBytes: 24980000,
      createdAt: daysAgo(3),
    },
  ];

  const releaseIds: Record<string, number> = {};
  for (const r of releaseDefs) {
    const manifest = {
      version: r.version,
      min_from_version: r.minFromVersion,
      released_at: r.createdAt.toISOString(),
      key_id: releaseKeyId,
      files: [
        { path: "box-engine.tar.zst", sha256: sha256Hex(`engine-${r.version}`), size_bytes: Math.round(r.sizeBytes * 0.7) },
        { path: "migrations.sql", sha256: sha256Hex(`migrations-${r.version}`), size_bytes: 18420 },
        { path: "config.patch.json", sha256: sha256Hex(JSON.stringify(r.configChanges)), size_bytes: 2048 },
      ],
      migrations: [`001_release_${r.version.replace(/\./g, "_")}.sql`],
      config_changes: r.configChanges,
      model_catalog_changes: r.modelChanges,
      notes_summary: r.notesMd,
    };
    const sig = signCanonical(manifest, releaseKey.privateKeyPem);
    const [res] = await db.insert(releases).values({
      version: r.version,
      minFromVersion: r.minFromVersion,
      notesMd: r.notesMd,
      manifest,
      signature: sig,
      keyId: releaseKeyId,
      sizeBytes: r.sizeBytes,
      createdAt: r.createdAt,
    });
    releaseIds[r.version] = Number(res.insertId);
  }

  // Active Rollout for 1.6.3
  const [rolloutRes] = await db.insert(rollouts).values({
    releaseId: releaseIds["1.6.3"],
    ring: "canary",
    status: "active",
  });
  const rolloutId = Number(rolloutRes.insertId);

  await db.insert(rolloutTargets).values([
    {
      rolloutId,
      deviceId: deviceIds["GUDU-MCARE-01"],
      orgId: orgIds["mysuru-care"],
      windowStart: daysAgo(2),
      windowEnd: daysAgo(1),
      approvedByEmail: "it@mysurucare.demo",
      status: "applied",
      resultMessage: "Signature verified (GUDU-REL-2026-01); backup taken; health check passed in 1.8s.",
    },
    {
      rolloutId,
      deviceId: deviceIds["GUDU-HDCCB-01"],
      orgId: orgIds["hdccb"],
      windowStart: daysFromNow(1),
      windowEnd: daysFromNow(2),
      approvedByEmail: null,
      status: "pending_approval",
      resultMessage: "Waiting for Customer IT admin maintenance window approval.",
    },
    {
      rolloutId,
      deviceId: deviceIds["GUDU-UDUPI-01"],
      orgId: orgIds["udupi-coop"],
      windowStart: daysAgo(2),
      windowEnd: daysAgo(1),
      approvedByEmail: "it@udupicoop.demo",
      status: "rolled_back",
      resultMessage: "Health check failed (min_from_version 1.6.2 required; box on 1.5.0). Rolled back automatically to 1.5.0.",
    },
  ]);

  // One-time air-gapped install code for Hassan DR box
  await db.insert(installCodes).values({
    deviceId: deviceIds["GUDU-HDCCB-DR"],
    releaseId: releaseIds["1.6.3"],
    codeDisplay: "GUDU-8842-K7P9",
    codeHash: sha256Hex("GUDU-8842-K7P9"),
    expiresAt: daysFromNow(7),
  });

  // 7. Alerts & Support Tickets with Scrubbed Diagnostics
  await db.insert(alerts).values([
    {
      orgId: orgIds["udupi-coop"],
      deviceId: deviceIds["GUDU-UDUPI-01"],
      severity: "warn",
      code: "LICENCE_EXPIRING_SOON",
      message: "Offline licence LIC-UDUPI-01-2026 expires in 12 days. Renew and import before expiry; documents remain accessible.",
    },
    {
      orgId: orgIds["hdccb"],
      deviceId: deviceIds["GUDU-HDCCB-01"],
      severity: "info",
      code: "UPDATE_APPROVAL_PENDING",
      message: "Signed release 1.6.3 is ready for maintenance window approval on Hassan Bank HQ Box.",
    },
    {
      orgId: orgIds["udupi-coop"],
      deviceId: deviceIds["GUDU-UDUPI-01"],
      severity: "danger",
      code: "ROLLOUT_ROLLED_BACK",
      message: "Release 1.6.3 rolled back on Udupi Central Box because version 1.6.2 is required first.",
    },
  ]);

  await db.insert(tickets).values([
    {
      orgId: orgIds["hdccb"],
      deviceId: deviceIds["GUDU-HDCCB-01"],
      title: "Clarification on air-gapped USB update procedure for Channarayapatna DR box",
      description: "Attached scrubbed diagnostic snapshot from HQ box. Please confirm whether the 1.6.3 .gudu bundle can be carried on a single signed USB drive to our DR site.",
      status: "open",
      priority: "normal",
      createdByEmail: "it@hdccb.demo",
      diagnosticPayload: {
        box_serial: "GUDU-HDCCB-01",
        software_version: "1.6.2",
        mode: "connected",
        scrubbed_notice: "Contains zero document names, passages, questions, answers, or user names.",
        error_codes: { OCR_TIMEOUT: 0, MODEL_RETRY: 1 },
        disk_pct: 38.4,
        last_backup_verified: true,
      },
    },
    {
      orgId: orgIds["udupi-coop"],
      deviceId: deviceIds["GUDU-UDUPI-01"],
      title: "Requesting licence renewal file for next 12 months",
      description: "Our branch box shows the 12-day renewal banner. Please issue the renewed Ed25519 licence file for offline import.",
      status: "in_progress",
      priority: "high",
      createdByEmail: "it@udupicoop.demo",
      diagnosticPayload: null,
    },
  ]);

  await db.insert(consoleAuditLog).values([
    { orgId: null, actorEmail: "ops@gudu.demo", action: "release.signed", target: "version 1.6.3", detail: { key_id: releaseKeyId } },
    { orgId: orgIds["mysuru-care"], actorEmail: "it@mysurucare.demo", action: "rollout.approved", target: "GUDU-MCARE-01", detail: { version: "1.6.3" } },
    { orgId: orgIds["hdccb"], actorEmail: "ops@gudu.demo", action: "licence.issued", target: "LIC-HDCCB-01-2026", detail: { seats: 60 } },
  ]);

  // ============================================================================
  // 8. VIRTUAL DEMO BOX 1: Hassan District Co-operative Bank HQ (/box/hdccb-hq)
  // ============================================================================
  const [hdccbBoxRes] = await db.insert(boxes).values({
    slug: "hdccb-hq",
    serial: "GUDU-HDCCB-01",
    orgName: "Hassan District Co-operative Bank (demo)",
    siteName: "Hassan Head Office",
    mode: "connected",
    version: "1.6.2",
    answerMode: "standin",
    telemetryEnabled: true,
    storeQuestionTextInAudit: true,
    standingNotice: null,
    licenceJson: deviceLicences["GUDU-HDCCB-01"],
    privateKeyEncrypted: encryptSecret(deviceKeys["GUDU-HDCCB-01"].privateKeyPem),
    publicKeyPem: deviceKeys["GUDU-HDCCB-01"].publicKeyPem,
    settings: {
      defaultLanguage: "en",
      ldapSimulationEnabled: true,
      ldapDirectoryHost: "ldaps://ad.hdccb.internal:636",
      retentionDefaultDays: 2555,
    },
  });
  const hdccbBoxId = Number(hdccbBoxRes.insertId);

  // Box users (Section 8)
  const [hdccbAdmin] = await db.insert(boxUsers).values({
    boxId: hdccbBoxId, email: "admin@hdccb.demo", name: "Raghavendra Rao", passwordHash, role: "box_admin", department: "IT & Systems",
  });
  const [hdccbLoansMgr] = await db.insert(boxUsers).values({
    boxId: hdccbBoxId, email: "loans.manager@hdccb.demo", name: "Lakshmi Narayana", passwordHash, role: "collection_manager", department: "Credit & Loans",
  });
  const [hdccbClerk] = await db.insert(boxUsers).values({
    boxId: hdccbBoxId, email: "clerk@hdccb.demo", name: "Manjunath Gowda", passwordHash, role: "member", department: "Hassan Main Branch",
  });
  const [hdccbAuditor] = await db.insert(boxUsers).values({
    boxId: hdccbBoxId, email: "auditor@hdccb.demo", name: "Savitha Kulkarni", passwordHash, role: "auditor", department: "Internal Audit & Compliance",
  });

  // Groups
  const [grpAllStaff] = await db.insert(groups).values({ boxId: hdccbBoxId, name: "All Branch Staff", description: "Clerks, cashiers, and branch officers" });
  const [grpLoans] = await db.insert(groups).values({ boxId: hdccbBoxId, name: "Credit & Loans Committee", description: "Loan managers and credit officers" });
  const [grpBoard] = await db.insert(groups).values({ boxId: hdccbBoxId, name: "Board & Executive Secretariat", description: "Restricted access to board minutes and resolutions" });

  await db.insert(groupMembers).values([
    { boxId: hdccbBoxId, groupId: Number(grpAllStaff.insertId), userId: Number(hdccbAdmin.insertId) },
    { boxId: hdccbBoxId, groupId: Number(grpAllStaff.insertId), userId: Number(hdccbLoansMgr.insertId) },
    { boxId: hdccbBoxId, groupId: Number(grpAllStaff.insertId), userId: Number(hdccbClerk.insertId) },
    { boxId: hdccbBoxId, groupId: Number(grpLoans.insertId), userId: Number(hdccbAdmin.insertId) },
    { boxId: hdccbBoxId, groupId: Number(grpLoans.insertId), userId: Number(hdccbLoansMgr.insertId) },
    { boxId: hdccbBoxId, groupId: Number(grpBoard.insertId), userId: Number(hdccbAdmin.insertId) },
    // NOTE: clerk@hdccb.demo is deliberately NOT in Board & Executive Secretariat
  ]);

  // Collections
  const [colLoans] = await db.insert(collections).values({
    boxId: hdccbBoxId, slug: "loan-policies", name: "Loan Policies & Gold Loans",
    description: "Active and superseded gold loan, crop loan, and SHG credit policies.",
    languages: ["en", "kn"], retentionDays: 2555, legalHold: false, restricted: false,
  });
  const [colKyc] = await db.insert(collections).values({
    boxId: hdccbBoxId, slug: "kyc-procedures", name: "KYC & AML Procedures",
    description: "Customer onboarding, Re-KYC timelines, and high-risk account verification.",
    languages: ["en", "kn"], retentionDays: 3650, legalHold: true, restricted: false,
  });
  const [colCirculars] = await db.insert(collections).values({
    boxId: hdccbBoxId, slug: "internal-circulars", name: "Internal Circulars (English & Kannada)",
    description: "Head office circulars including scanned Kannada branch notices processed via OCR.",
    languages: ["kn", "en"], retentionDays: 1825, legalHold: false, restricted: false,
  });
  const [colBoard] = await db.insert(collections).values({
    boxId: hdccbBoxId, slug: "board-minutes", name: "Board Minutes (Restricted)",
    description: "Confidential Board of Directors resolutions and NPA provisioning minutes. Restricted to Executive Secretariat.",
    languages: ["en"], retentionDays: 3650, legalHold: true, restricted: true,
  });

  // Collection Grants
  await db.insert(collectionGrants).values([
    { boxId: hdccbBoxId, collectionId: Number(colLoans.insertId), groupId: Number(grpAllStaff.insertId), level: "reader" },
    { boxId: hdccbBoxId, collectionId: Number(colLoans.insertId), groupId: Number(grpLoans.insertId), level: "manager" },
    { boxId: hdccbBoxId, collectionId: Number(colKyc.insertId), groupId: Number(grpAllStaff.insertId), level: "reader" },
    { boxId: hdccbBoxId, collectionId: Number(colCirculars.insertId), groupId: Number(grpAllStaff.insertId), level: "reader" },
    { boxId: hdccbBoxId, collectionId: Number(colCirculars.insertId), groupId: Number(grpLoans.insertId), level: "editor" },
    // Board minutes granted ONLY to grpBoard (clerk has NO access!)
    { boxId: hdccbBoxId, collectionId: Number(colBoard.insertId), groupId: Number(grpBoard.insertId), level: "manager" },
  ]);

  // Fictional Documents & Chunks for HDCCB HQ
  const hdccbDocs: Array<{
    collectionId: number;
    title: string;
    filename: string;
    mime: string;
    language: "en" | "kn";
    version: number;
    isLatest: boolean;
    ocrApplied: boolean;
    pages: number;
    passages: Array<{ page: number; heading: string; text: string }>;
  }> = [
    {
      collectionId: Number(colLoans.insertId),
      title: "Gold Loan Policy (Demo)",
      filename: "HDCCB_Gold_Loan_Policy_v2_Superseded.pdf",
      mime: "application/pdf",
      language: "en",
      version: 2,
      isLatest: false,
      ocrApplied: false,
      pages: 14,
      passages: [
        {
          page: 4,
          heading: "Section 2.1 · Loan-to-Value (LTV) Limit (Superseded v2)",
          text: "Under Policy Version 2 (effective April 2024 to March 2026), the maximum Loan-to-Value ratio for agricultural and household gold ornaments was capped at 70% of the 30-day average 22-carat bullion value. This version has been superseded by Version 3.",
        },
      ],
    },
    {
      collectionId: Number(colLoans.insertId),
      title: "Gold Loan Policy (Demo)",
      filename: "HDCCB_Gold_Loan_Policy_v3.pdf",
      mime: "application/pdf",
      language: "en",
      version: 3,
      isLatest: true,
      ocrApplied: false,
      pages: 18,
      passages: [
        {
          page: 12,
          heading: "Section 4.2 · Loan-to-Value Ratio & Appraisal Rules",
          text: "Under Gold Loan Policy v3 (effective 1 April 2026), branches may sanction up to 75% Loan-to-Value (LTV) on hallmarked 22-carat gold ornaments, with a per-borrower ceiling of Rs. 15,00,000 for regular members and Rs. 20,00,000 for agricultural gold loans. Dual appraisal by an empanelled gold appraiser and the branch manager is mandatory above Rs. 5,00,000.",
        },
        {
          page: 14,
          heading: "Section 5.1 · Interest Rate, Tenure & Renewal",
          text: "Standard gold loan tenure is 12 months with bullet repayment or monthly interest servicing. Interest rate is 9.25% p.a. for agricultural gold loans and 10.50% p.a. for general household gold loans. Renewal requires full payment of accrued interest and fresh re-weighing of pledged ornaments in the borrower's presence.",
        },
        {
          page: 16,
          heading: "Section 6.3 · Auction Notice & Grace Period",
          text: "If a gold loan remains overdue beyond 90 days past maturity, the branch must issue a registered Kannada and English notice granting a 15-day final redemption window before scheduling a public auction approved by the Regional Office.",
        },
      ],
    },
    {
      collectionId: Number(colCirculars.insertId),
      title: "ಚಿನ್ನದ ಸಾಲದ ಮಾರ್ಗಸೂಚಿ ಸುತ್ತೋಲೆ 2026 (Scanned Kannada Circular · Demo)",
      filename: "HDCCB_Circular_2026_14_Kannada_Scan.pdf",
      mime: "application/pdf",
      language: "kn",
      version: 1,
      isLatest: true,
      ocrApplied: true,
      pages: 3,
      passages: [
        {
          page: 1,
          heading: "ಸುತ್ತೋಲೆ ಸಂಖ್ಯೆ 2026/14 · ಚಿನ್ನದ ಸಾಲದ ಮಿತಿ ಮತ್ತು ಬಡ್ಡಿದರ",
          text: "ಹಾಸನ ಜಿಲ್ಲಾ ಸಹಕಾರಿ ಬ್ಯಾಂಕ್ (ಡೆಮೊ) ಎಲ್ಲಾ ಶಾಖೆಗಳಿಗೆ ಸೂಚನೆ: 2026ರ ಏಪ್ರಿಲ್ 1ರಿಂದ ಜಾರಿಗೆ ಬರುವಂತೆ 22 ಕ್ಯಾರೆಟ್ ಹಾಲ್‌ಮಾರ್ಕ್ ಚಿನ್ನದ ಆಭರಣಗಳ ಮೇಲೆ ಗರಿಷ್ಠ 75% ಮೌಲ್ಯದವರೆಗೆ ಸಾಲ ಮಂಜೂರು ಮಾಡಬಹುದು. ಕೃಷಿ ಚಿನ್ನದ ಸಾಲಕ್ಕೆ ವಾರ್ಷಿಕ 9.25% ಬಡ್ಡಿದರ ಮತ್ತು ಗರಿಷ್ಠ ರೂ. 20,00,000 ಮಿತಿ ಅನ್ವಯಿಸುತ್ತದೆ.",
        },
        {
          page: 2,
          heading: "ಭಾಗ 2 · ದ್ವಿ-ಪರಿಶೀಲನೆ ಮತ್ತು ಕೆವೈಸಿ ದಾಖಲೆಗಳು",
          text: "ರೂ. 5,00,000 ಮೇಲ್ಪಟ್ಟ ಚಿನ್ನದ ಸಾಲಗಳಿಗೆ ಶಾಖಾ ವ್ಯವಸ್ಥಾಪಕರು ಮತ್ತು ಅಧಿಕೃತ ಚಿನ್ನದ ಮೌಲ್ಯಮಾಪಕರು ಇಬ್ಬರೂ ಸಹಿ ಮಾಡುವುದು ಕಡ್ಡಾಯವಾಗಿದೆ. ಸಾಲಗಾರರ ಆಧಾರ್ ಮತ್ತು ಪ್ಯಾನ್ ಪ್ರತಿಗಳನ್ನು ಶಾಖೆಯ ಭೌತಿಕ ಕಡತದಲ್ಲಿ ಸಂರಕ್ಷಿಸಬೇಕು.",
        },
      ],
    },
    {
      collectionId: Number(colKyc.insertId),
      title: "KYC & Re-KYC Compliance Manual (Demo)",
      filename: "HDCCB_KYC_Manual_2026.pdf",
      mime: "application/pdf",
      language: "en",
      version: 4,
      isLatest: true,
      ocrApplied: false,
      pages: 22,
      passages: [
        {
          page: 7,
          heading: "Section 3.1 · Periodic Re-KYC Frequency",
          text: "Periodic KYC updation must be completed at least once every 2 years for high-risk customers, once every 8 years for medium-risk customers, and once every 10 years for low-risk customers. Self-declaration of no change in address is permitted for low-risk accounts.",
        },
        {
          page: 11,
          heading: "Section 4.4 · Cash Transaction Reporting Threshold",
          text: "Branches must log all single or aggregated cash deposits or withdrawals of Rs. 10,00,000 and above in a calendar month and escalate to the Principal Officer within 3 working days.",
        },
      ],
    },
    {
      collectionId: Number(colBoard.insertId),
      title: "Board of Directors Minutes — Q3 FY26 (Confidential Demo)",
      filename: "HDCCB_Board_Minutes_Q3_FY26_Restricted.pdf",
      mime: "application/pdf",
      language: "en",
      version: 1,
      isLatest: true,
      ocrApplied: false,
      pages: 9,
      passages: [
        {
          page: 5,
          heading: "Resolution 18/2026 · Special NPA Provisioning Reserve",
          text: "CONFIDENTIAL BOARD RESOLUTION: The Board approved allocating an additional Rs. 4.20 crore special provisioning buffer for restructured textile cooperative accounts in Arsikere taluk, and authorised a confidential merger feasibility study with two neighbouring credit societies.",
        },
      ],
    },
  ];

  let prevGoldLoanDocId: number | null = null;
  let goldLoanV3DocId = 0;

  for (const d of hdccbDocs) {
    const supersedes: number | null =
      d.title.includes("Gold Loan") && d.version === 3 ? prevGoldLoanDocId : null;
    const insertedDoc = await db.insert(documents).values({
      boxId: hdccbBoxId,
      collectionId: d.collectionId,
      title: d.title,
      filename: d.filename,
      mime: d.mime,
      language: d.language,
      pages: d.pages,
      sha256: sha256Hex(`${d.filename}-${d.version}`),
      version: d.version,
      supersedesId: supersedes,
      isLatest: d.isLatest,
      ocrApplied: d.ocrApplied,
      status: "ready",
      uploadedByEmail: "loans.manager@hdccb.demo",
    });
    const docId: number = Number(insertedDoc[0].insertId);
    if (d.title.includes("Gold Loan") && d.version === 2) prevGoldLoanDocId = docId;
    if (d.title.includes("Gold Loan") && d.version === 3) goldLoanV3DocId = docId;

    for (const p of d.passages) {
      await db.insert(chunks).values({
        boxId: hdccbBoxId,
        collectionId: d.collectionId,
        documentId: docId,
        pageFrom: p.page,
        pageTo: p.page,
        headingPath: p.heading,
        text: p.text,
        language: d.language,
        tokens: Math.round(p.text.split(/\s+/).length * 1.3),
        embedding: computeLocalEmbedding(`${d.title} ${p.heading} ${p.text}`),
      });
    }
  }

  // Installed models & prompt templates for HDCCB
  await db.insert(installedModels).values([
    { boxId: hdccbBoxId, slug: "sarvam-30b", name: "Sarvam-30B", role: "chat", licenceName: "Apache 2.0", licenceAcceptedAt: daysAgo(30), endpoint: "http://127.0.0.1:11434/v1", status: "active" },
    { boxId: hdccbBoxId, slug: "bge-m3", name: "BGE-M3 Multilingual", role: "embedding", licenceName: "MIT", licenceAcceptedAt: daysAgo(30), endpoint: "http://127.0.0.1:11434/v1", status: "active" },
    { boxId: hdccbBoxId, slug: "gemma-4", name: "Gemma 4", role: "chat", licenceName: "Gemma Terms of Use", licenceAcceptedAt: null, endpoint: "http://127.0.0.1:11434/v1", status: "unaccepted" },
  ]);

  await db.insert(promptTemplates).values([
    { boxId: hdccbBoxId, name: "Gold loan LTV & interest check", collectionSlug: "loan-policies", promptText: "What is the current LTV limit, interest rate, and dual appraisal threshold for gold loans?", language: "en" },
    { boxId: hdccbBoxId, name: "ಕನ್ನಡ ಚಿನ್ನದ ಸಾಲದ ನಿಯಮಗಳು", collectionSlug: "internal-circulars", promptText: "ಕೃಷಿ ಚಿನ್ನದ ಸಾಲದ ಬಡ್ಡಿದರ ಮತ್ತು ಗರಿಷ್ಠ ಮಿತಿ ಎಷ್ಟು?", language: "kn" },
    { boxId: hdccbBoxId, name: "Re-KYC schedule by risk tier", collectionSlug: "kyc-procedures", promptText: "How often must periodic Re-KYC be completed for high, medium, and low risk accounts?", language: "en" },
  ]);

  // Sample cited chat for HDCCB
  const [sampleChat] = await db.insert(chats).values({
    boxId: hdccbBoxId,
    userId: Number(hdccbClerk.insertId),
    title: "Gold loan LTV & dual appraisal rule",
    language: "en",
  });
  await db.insert(messages).values([
    {
      boxId: hdccbBoxId,
      chatId: Number(sampleChat.insertId),
      role: "user",
      content: "What is the current LTV limit and dual appraisal rule for gold loans?",
    },
    {
      boxId: hdccbBoxId,
      chatId: Number(sampleChat.insertId),
      role: "assistant",
      content:
        "Under the active **Gold Loan Policy (Demo) v3** (effective 1 April 2026), branches may sanction up to **75% Loan-to-Value (LTV)** on hallmarked 22-carat gold ornaments, with a per-borrower ceiling of Rs. 15,00,000 for regular members and Rs. 20,00,000 for agricultural gold loans [1].\n\nFor any gold loan above **Rs. 5,00,000**, dual appraisal by both an empanelled gold appraiser and the branch manager is mandatory [1].",
      citations: [
        {
          index: 1,
          documentId: goldLoanV3DocId,
          documentTitle: "Gold Loan Policy (Demo)",
          version: 3,
          pageFrom: 12,
          pageTo: 12,
          headingPath: "Section 4.2 · Loan-to-Value Ratio & Appraisal Rules",
          snippet:
            "Under Gold Loan Policy v3 (effective 1 April 2026), branches may sanction up to 75% Loan-to-Value (LTV) on hallmarked 22-carat gold ornaments...",
          collectionName: "Loan Policies & Gold Loans",
        },
      ],
      answerMode: "standin",
      modelName: "Demo stand-in (hosted preview)",
      notFound: false,
      latencyMs: 640,
      feedback: "up",
    },
  ]);

  // Seed encrypted backup, telemetry log, applied update, and hash-chained audit records
  await db.insert(backups).values({
    boxId: hdccbBoxId,
    filename: "gudu-hdccb-hq-2026-12-03.enc.bak",
    sizeBytes: 42854000,
    sha256: sha256Hex("backup-hdccb-2026-12-03"),
    encryptedPayload: encryptSecret(JSON.stringify({ box: "hdccb-hq", version: "1.6.2", docs: 5 })),
    status: "verified",
  });

  await db.insert(appliedUpdates).values({
    boxId: hdccbBoxId,
    version: "1.6.2",
    previousVersion: "1.5.0",
    manifestHash: sha256Hex("manifest-1.6.2"),
    keyId: releaseKeyId,
    method: "online",
    result: "applied",
    detail: "Ed25519 signature verified; pre-update encrypted backup created; health check passed.",
  });

  const hdccbSampleTelemetry = {
    schema_version: 1,
    box_serial: "GUDU-HDCCB-01",
    software_version: "1.6.2",
    recorded_at: new Date().toISOString(),
    uptime_seconds: 1296000,
    cpu_pct: 24.5,
    memory_pct: 61.2,
    disk_pct: 38.4,
    gpu_pct: 42.0,
    ingest_queue_depth: 0,
    documents_count: 5,
    users_count: 4,
    questions_today: 84,
    error_counts: {},
    last_backup_at: daysAgo(1).toISOString(),
    licence_id: "LIC-HDCCB-01-2026",
  };
  await db.insert(telemetryLog).values({
    boxId: hdccbBoxId,
    payload: hdccbSampleTelemetry,
    signature: signCanonical(hdccbSampleTelemetry, deviceKeys["GUDU-HDCCB-01"].privateKeyPem),
    status: "sent",
  });

  await appendBoxAudit({ boxId: hdccbBoxId, actorId: Number(hdccbAdmin.insertId), actorEmail: "admin@hdccb.demo", action: "auth.signin", target: "box:hdccb-hq", detail: { method: "password" }, createdAtIso: daysAgo(5).toISOString() });
  await appendBoxAudit({ boxId: hdccbBoxId, actorId: Number(hdccbLoansMgr.insertId), actorEmail: "loans.manager@hdccb.demo", action: "document.upload", target: "Gold Loan Policy (Demo) v3", detail: { collection: "loan-policies", supersedes: "v2" }, createdAtIso: daysAgo(4).toISOString() });
  await appendBoxAudit({ boxId: hdccbBoxId, actorId: Number(hdccbAdmin.insertId), actorEmail: "admin@hdccb.demo", action: "permission.grant", target: "Board Minutes (Restricted)", detail: { group: "Board & Executive Secretariat", level: "manager" }, createdAtIso: daysAgo(3).toISOString() });
  await appendBoxAudit({ boxId: hdccbBoxId, actorId: Number(hdccbClerk.insertId), actorEmail: "clerk@hdccb.demo", action: "chat.ask", target: "loan-policies", detail: { question: "What is the current LTV limit and dual appraisal rule for gold loans?", citations: 1 }, createdAtIso: daysAgo(1).toISOString() });
  await appendBoxAudit({ boxId: hdccbBoxId, actorId: Number(hdccbAdmin.insertId), actorEmail: "admin@hdccb.demo", action: "backup.verified", target: "gudu-hdccb-hq-2026-12-03.enc.bak", detail: { cipher: "aes-256-gcm" }, createdAtIso: daysAgo(1).toISOString() });

  // ============================================================================
  // 9. VIRTUAL DEMO BOX 2: Mysuru Care Hospital (/box/mysuru-care)
  // ============================================================================
  const [mcareBoxRes] = await db.insert(boxes).values({
    slug: "mysuru-care",
    serial: "GUDU-MCARE-01",
    orgName: "Mysuru Care Hospital (demo)",
    siteName: "Mysuru Main Campus",
    mode: "connected",
    version: "1.6.3",
    answerMode: "standin",
    telemetryEnabled: true,
    storeQuestionTextInAudit: true,
    standingNotice: "Administrative & SOP reference only — contains zero patient data. All clinical decisions require a qualified clinician.",
    licenceJson: deviceLicences["GUDU-MCARE-01"],
    privateKeyEncrypted: encryptSecret(deviceKeys["GUDU-MCARE-01"].privateKeyPem),
    publicKeyPem: deviceKeys["GUDU-MCARE-01"].publicKeyPem,
    settings: { defaultLanguage: "en", retentionDefaultDays: 1825 },
  });
  const mcareBoxId = Number(mcareBoxRes.insertId);

  const [mcareAdmin] = await db.insert(boxUsers).values({
    boxId: mcareBoxId, email: "admin@mysurucare.demo", name: "Dr. Kavitha Hegde", passwordHash, role: "box_admin", department: "Hospital Administration",
  });
  const [grpHospitalStaff] = await db.insert(groups).values({ boxId: mcareBoxId, name: "Hospital Staff", description: "Nursing supervisors, procurement, and admin teams" });
  await db.insert(groupMembers).values({ boxId: mcareBoxId, groupId: Number(grpHospitalStaff.insertId), userId: Number(mcareAdmin.insertId) });

  const [colSop] = await db.insert(collections).values({
    boxId: mcareBoxId, slug: "nursing-admin-sops", name: "Nursing & Administrative SOPs",
    description: "Standard operating procedures for ward handover, sterilisation logs, and emergency procurement. Zero patient records.",
    languages: ["en", "kn"], retentionDays: 1825, legalHold: false, restricted: false,
  });
  await db.insert(collectionGrants).values({
    boxId: mcareBoxId, collectionId: Number(colSop.insertId), groupId: Number(grpHospitalStaff.insertId), level: "manager",
  });

  const [sopDocRes] = await db.insert(documents).values({
    boxId: mcareBoxId,
    collectionId: Number(colSop.insertId),
    title: "Ward Shift Handover & Sterilisation SOP (Demo)",
    filename: "MysuruCare_Ward_SOP_v2.pdf",
    mime: "application/pdf",
    language: "en",
    pages: 10,
    sha256: sha256Hex("MysuruCare_Ward_SOP_v2"),
    version: 2,
    isLatest: true,
    ocrApplied: false,
    status: "ready",
    uploadedByEmail: "admin@mysurucare.demo",
  });

  await db.insert(chunks).values([
    {
      boxId: mcareBoxId,
      collectionId: Number(colSop.insertId),
      documentId: Number(sopDocRes.insertId),
      pageFrom: 3,
      pageTo: 3,
      headingPath: "Section 2.4 · Shift Handover Checklist",
      text: "Incoming and outgoing nursing supervisors must complete a 15-minute bedside handover using the ISBAR checklist and co-sign the controlled-drug register before shift sign-off. No patient names are entered into Gudu; use Gudu strictly for SOP lookup.",
      language: "en",
      tokens: 58,
      embedding: computeLocalEmbedding("Ward Shift Handover Checklist ISBAR controlled-drug register nursing SOP"),
    },
    {
      boxId: mcareBoxId,
      collectionId: Number(colSop.insertId),
      documentId: Number(sopDocRes.insertId),
      pageFrom: 7,
      pageTo: 7,
      headingPath: "Section 5.1 · Emergency Consumables Procurement",
      text: "Emergency procurement of theatre consumables up to Rs. 2,50,000 may be approved jointly by the Medical Superintendent and Chief Pharmacist, with purchase order regularisation within 48 hours.",
      language: "en",
      tokens: 46,
      embedding: computeLocalEmbedding("Emergency Consumables Procurement Medical Superintendent Chief Pharmacist 250000"),
    },
  ]);

  await db.insert(installedModels).values([
    { boxId: mcareBoxId, slug: "sarvam-30b", name: "Sarvam-30B", role: "chat", licenceName: "Apache 2.0", licenceAcceptedAt: daysAgo(20), endpoint: "http://127.0.0.1:11434/v1", status: "active" },
    { boxId: mcareBoxId, slug: "bge-m3", name: "BGE-M3 Multilingual", role: "embedding", licenceName: "MIT", licenceAcceptedAt: daysAgo(20), endpoint: "http://127.0.0.1:11434/v1", status: "active" },
  ]);

  await db.insert(promptTemplates).values([
    { boxId: mcareBoxId, name: "Ward shift handover SOP", collectionSlug: "nursing-admin-sops", promptText: "What is required during a nursing shift handover?", language: "en" },
    { boxId: mcareBoxId, name: "Emergency procurement threshold", collectionSlug: "nursing-admin-sops", promptText: "Who can approve emergency procurement of theatre consumables and up to what limit?", language: "en" },
  ]);

  await appendBoxAudit({ boxId: mcareBoxId, actorId: Number(mcareAdmin.insertId), actorEmail: "admin@mysurucare.demo", action: "update.applied", target: "version 1.6.3", detail: { key_id: releaseKeyId, method: "online" }, createdAtIso: daysAgo(2).toISOString() });

  return { seeded: true, message: "Seeded Gudu fleet console and 2 virtual demo boxes" };
}
