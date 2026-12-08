/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 * Comprehensive unit and integration tests for Gudu security invariants,
 * Ed25519 signing, telemetry allowlist, permission pre-filtering, audit hash-chaining,
 * multilingual Kannada/English retrieval, and Console/Box isolation.
 */
import { describe, expect, it } from "vitest";
import {
  decryptSecret,
  encryptSecret,
  generateEd25519KeyPair,
  signCanonical,
  verifyCanonical,
} from "./lib/crypto";
import {
  computeLocalEmbedding,
  cosineSimilarity,
  detectLanguage,
  reciprocalRankFusion,
} from "./lib/embeddings";
import { TelemetryPayloadSchema } from "../shared/telemetry";

const BASE_URL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

async function loginAndGetCookie(url: string, email: string, password: string): Promise<string> {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  expect(res.status).toBe(200);
  const raw = res.headers.get("set-cookie") || "";
  const cookiePair = raw.split(";")[0];
  expect(cookiePair.length).toBeGreaterThan(5);
  return cookiePair;
}

describe("1. Cryptographic & Signing Invariants (Ed25519 + AES-256-GCM)", () => {
  it("generates Ed25519 keypairs, signs canonical JSON, and rejects tampered payloads", () => {
    const kp = generateEd25519KeyPair();
    const payload = { version: "1.6.4", sha256: "abc123", ring: "canary" };
    const sig = signCanonical(payload, kp.privateKeyPem);

    expect(verifyCanonical(payload, sig, kp.publicKeyPem)).toBe(true);
    // Tampering with even one character must fail verification
    expect(verifyCanonical({ ...payload, version: "1.6.5" }, sig, kp.publicKeyPem)).toBe(false);
  });

  it("encrypts and decrypts private keys with AES-256-GCM", () => {
    const secret = "-----BEGIN PRIVATE KEY-----\ntest-key\n-----END PRIVATE KEY-----";
    const enc = encryptSecret(secret);
    expect(enc).not.toContain("test-key");
    expect(decryptSecret(enc)).toBe(secret);
  });
});

describe("2. Strict Telemetry Allowlist Enforcement", () => {
  it("accepts a valid allowlisted heartbeat payload", () => {
    const valid = {
      schema_version: 1,
      box_serial: "GUDU-HDCCB-01",
      software_version: "1.6.2",
      recorded_at: new Date().toISOString(),
      uptime_seconds: 86400,
      cpu_pct: 22.4,
      memory_pct: 48.1,
      disk_pct: 37.5,
      gpu_pct: 14.0,
      ingest_queue_depth: 0,
      documents_count: 142,
      users_count: 28,
      questions_today: 89,
      error_counts: {},
      last_backup_at: new Date().toISOString(),
      licence_id: "LIC-HDCCB-01-2026",
    };
    const parsed = TelemetryPayloadSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("rejects any heartbeat containing document text, prompts, filenames, or user emails", () => {
    const forbidden = [
      { prompt: "What is the crop loan rate?" },
      { document: "Board minutes confidential" },
      { filename: "board_minutes_2026.pdf" },
      { user_email: "clerk@hdccb.demo" },
      { answer: "7.0% interest rate" },
    ];
    for (const extra of forbidden) {
      const parsed = TelemetryPayloadSchema.safeParse({
        schema_version: 1,
        device_serial: "GUDU-HDCCB-01",
        recorded_at: new Date().toISOString(),
        software_version: "1.6.2",
        uptime_seconds: 86400,
        cpu_pct: 20,
        mem_pct: 40,
        gpu_pct: 10,
        gpu_temp_c: 50,
        disk_used_pct: 30,
        docs_count: 10,
        queries_24h: 5,
        errors_24h: 0,
        licence_days_left: 200,
        audit_chain_ok: true,
        ...extra,
      });
      expect(parsed.success).toBe(false);
    }
  });
});

describe("3. Local Multilingual Embeddings & Reciprocal Rank Fusion", () => {
  it("detects Kannada, Devanagari, and English scripts", () => {
    expect(detectLanguage("ರೈತರಿಗೆ ಬೆಳೆ ಸಾಲದ ಬಡ್ಡಿ ದರ ಎಷ್ಟು?")).toBe("kn");
    expect(detectLanguage("किसानों के लिए फसल ऋण ब्याज दर")).toBe("hi");
    expect(detectLanguage("What is the crop loan interest rate?")).toBe("en");
  });

  it("computes deterministic cosine similarity and fuses rankings via RRF", () => {
    const v1 = computeLocalEmbedding("crop loan interest rate nabard");
    const v2 = computeLocalEmbedding("crop loan interest rate farmers");
    const v3 = computeLocalEmbedding("surgical theatre consumables sterilization");
    expect(cosineSimilarity(v1, v2)).toBeGreaterThan(cosineSimilarity(v1, v3));

    const fused = reciprocalRankFusion(
      [{ id: 10 }, { id: 20 }, { id: 30 }],
      [{ id: 20 }, { id: 10 }, { id: 40 }]
    );
    expect(fused[0].item.id === 10 || fused[0].item.id === 20).toBe(true);
    expect(fused.map(f => f.item.id)).toContain(40);
  });
});

describe("4. Live Server: Credits, Console Auth & Zero-Content Isolation", () => {
  it("returns X-Built-By: mydesignnexus header and healthy status", async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get("x-built-by")).toBe("mydesignnexus");
    const data = await res.json();
    expect(data.status).toBe("ok");
  });

  it("authenticates Fleet Operator and returns fleet overview without any box document content", async () => {
    const cookie = await loginAndGetCookie(
      `${BASE_URL}/api/v1/auth/login`,
      "ops@gudu.demo",
      "Demo@12345"
    );
    const overviewRes = await fetch(`${BASE_URL}/api/v1/overview`, {
      headers: { Cookie: cookie },
    });
    expect(overviewRes.status).toBe(200);
    const overview = await overviewRes.json();
    expect(overview.orgs.length).toBeGreaterThanOrEqual(5);
    expect(overview.kpis.totalBoxes).toBeGreaterThanOrEqual(6);
    // Ensure zero document content leaked into fleet overview
    const serialized = JSON.stringify(overview).toLowerCase();
    expect(serialized).not.toContain("treasury quorum");
    expect(serialized).not.toContain("ಬೆಳೆ ಸಾಲ");
  }, 15000);

  it("rejects telemetry heartbeats with forbidden content fields at HTTP 400", async () => {
    const res = await fetch(`${BASE_URL}/api/v1/heartbeats`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        schema_version: 1,
        device_serial: "GUDU-HDCCB-01",
        recorded_at: new Date().toISOString(),
        software_version: "1.6.2",
        uptime_seconds: 1000,
        cpu_pct: 12,
        mem_pct: 33,
        gpu_pct: 5,
        gpu_temp_c: 48,
        disk_used_pct: 22,
        docs_count: 10,
        queries_24h: 4,
        errors_24h: 0,
        licence_days_left: 200,
        audit_chain_ok: true,
        prompt: "SECRET USER PROMPT THAT MUST BE REJECTED",
      }),
    });
    expect(res.status).toBe(400);
  }, 15000);
});

describe("5. Live Box: Pre-Retrieval Permission Filtering, Kannada Search & Audit Chain", () => {
  it("enforces pre-retrieval collection permissions (Clerk NEVER sees Board Minutes; Admin DOES)", async () => {
    const clerkCookie = await loginAndGetCookie(
      `${BASE_URL}/box/hdccb-hq/api/v1/auth/login`,
      "clerk@hdccb.demo",
      "Demo@12345"
    );
    const adminCookie = await loginAndGetCookie(
      `${BASE_URL}/box/hdccb-hq/api/v1/auth/login`,
      "admin@hdccb.demo",
      "Demo@12345"
    );

    // Clerk searches for Board Minutes content ("treasury" / "quorum" / "SLR")
    const clerkSearchRes = await fetch(
      `${BASE_URL}/box/hdccb-hq/api/v1/search?q=${encodeURIComponent("treasury quorum board minutes")}`,
      { headers: { Cookie: clerkCookie } }
    );
    expect(clerkSearchRes.status).toBe(200);
    const clerkSearch = await clerkSearchRes.json();
    const clerkCollections = (clerkSearch.results || []).map((r: any) => r.collectionName);
    expect(clerkCollections.some((c: string) => c.includes("Board Minutes"))).toBe(false);

    // Admin searches the exact same query -> sees Board Minutes
    const adminSearchRes = await fetch(
      `${BASE_URL}/box/hdccb-hq/api/v1/search?q=${encodeURIComponent("treasury quorum board minutes")}`,
      { headers: { Cookie: adminCookie } }
    );
    expect(adminSearchRes.status).toBe(200);
    const adminSearch = await adminSearchRes.json();
    const adminCollections = (adminSearch.results || []).map((r: any) => r.collectionName);
    expect(adminCollections.some((c: string) => c.includes("Board Minutes"))).toBe(true);
  }, 15000);

  it("retrieves Kannada crop loan circular passages for Clerk", async () => {
    const clerkCookie = await loginAndGetCookie(
      `${BASE_URL}/box/hdccb-hq/api/v1/auth/login`,
      "clerk@hdccb.demo",
      "Demo@12345"
    );
    const knRes = await fetch(
      `${BASE_URL}/box/hdccb-hq/api/v1/search?q=${encodeURIComponent("ಬೆಳೆ ಸಾಲ ಬಡ್ಡಿ ದರ")}`,
      { headers: { Cookie: clerkCookie } }
    );
    expect(knRes.status).toBe(200);
    const knData = await knRes.json();
    expect((knData.results || []).length).toBeGreaterThan(0);
  }, 15000);

  it("verifies intact SHA-256 hash-chained box audit trail", async () => {
    const adminCookie = await loginAndGetCookie(
      `${BASE_URL}/box/hdccb-hq/api/v1/auth/login`,
      "admin@hdccb.demo",
      "Demo@12345"
    );
    const verifyRes = await fetch(`${BASE_URL}/box/hdccb-hq/api/v1/audit/verify`, {
      method: "POST",
      headers: { Cookie: adminCookie },
    });
    expect(verifyRes.status).toBe(200);
    const verify = await verifyRes.json();
    expect(verify.verified).toBe(true);
    expect(verify.totalRecords).toBeGreaterThan(0);
    expect(verify.firstBrokenId).toBeNull();
  }, 15000);
});
