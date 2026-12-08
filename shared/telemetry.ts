/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { z } from "zod";

/**
 * STRICT ALLOWLIST for box telemetry (Section 9.8).
 * Only numbers, versions, serials, timestamps, and error counts by code.
 * No free text, no document names, no passages, no questions, no answers.
 */
export const TelemetryPayloadSchema = z
  .object({
    schema_version: z.literal(1),
    box_serial: z.string().regex(/^[A-Z0-9-]{4,32}$/),
    software_version: z.string().regex(/^\d+\.\d+\.\d+$/),
    recorded_at: z.string().datetime(),
    uptime_seconds: z.number().int().nonnegative(),
    cpu_pct: z.number().min(0).max(100),
    memory_pct: z.number().min(0).max(100),
    disk_pct: z.number().min(0).max(100),
    gpu_pct: z.number().min(0).max(100).nullable(),
    ingest_queue_depth: z.number().int().nonnegative(),
    documents_count: z.number().int().nonnegative(),
    users_count: z.number().int().nonnegative(),
    questions_today: z.number().int().nonnegative(),
    error_counts: z.record(z.string().regex(/^[A-Z0-9_]{2,32}$/), z.number().int().nonnegative()),
    last_backup_at: z.string().datetime().nullable(),
    licence_id: z.string().regex(/^[A-Z0-9-]{4,40}$/),
  })
  .strict();

export type TelemetryPayload = z.infer<typeof TelemetryPayloadSchema>;

export const SignedTelemetryEnvelopeSchema = z
  .object({
    payload: TelemetryPayloadSchema,
    signature: z.string().min(32),
    box_serial: z.string().regex(/^[A-Z0-9-]{4,32}$/),
  })
  .strict();

export const LicencePayloadSchema = z
  .object({
    licence_id: z.string().min(4).max(40),
    org_name: z.string().min(2).max(160),
    box_serial: z.string().regex(/^[A-Z0-9-]{4,32}$/),
    tier: z.enum(["branch", "institution", "enterprise"]),
    seats: z.number().int().positive().max(10000),
    features: z.array(z.string().min(2).max(64)),
    valid_from: z.string().datetime(),
    valid_until: z.string().datetime(),
    key_id: z.string().min(4).max(40),
    demo_notice: z.string().default("Demo licences, no billing"),
  })
  .strict();

export type LicencePayload = z.infer<typeof LicencePayloadSchema>;

export const SignedLicenceFileSchema = z
  .object({
    payload: LicencePayloadSchema,
    signature: z.string().min(32),
  })
  .strict();

export const ReleaseManifestFileSchema = z.object({
  path: z.string().min(1),
  sha256: z.string().regex(/^[a-f0-9]{64}$/),
  size_bytes: z.number().int().nonnegative(),
});

export const ReleaseManifestSchema = z
  .object({
    version: z.string().regex(/^\d+\.\d+\.\d+$/),
    min_from_version: z.string().regex(/^\d+\.\d+\.\d+$/),
    released_at: z.string().datetime(),
    key_id: z.string().min(4).max(40),
    files: z.array(ReleaseManifestFileSchema),
    migrations: z.array(z.string()),
    config_changes: z.record(z.string(), z.unknown()),
    model_catalog_changes: z.array(z.string()),
    notes_summary: z.string().max(1000),
  })
  .strict();

export type ReleaseManifest = z.infer<typeof ReleaseManifestSchema>;

export const SignedReleaseBundleSchema = z
  .object({
    manifest: ReleaseManifestSchema,
    signature: z.string().min(32),
    install_code: z.string().optional(),
  })
  .strict();

export const TELEMETRY_FIELD_DESCRIPTIONS: Array<{
  field: keyof TelemetryPayload;
  type: string;
  description: string;
  example: string;
}> = [
  { field: "schema_version", type: "literal(1)", description: "Allowlist schema revision", example: "1" },
  { field: "box_serial", type: "string", description: "Hardware serial identifier", example: "GUDU-HDCCB-01" },
  { field: "software_version", type: "semver", description: "Installed Gudu box release", example: "1.6.2" },
  { field: "recorded_at", type: "ISO-8601", description: "UTC timestamp of snapshot", example: "2026-12-04T08:00:00Z" },
  { field: "uptime_seconds", type: "integer", description: "Seconds since last server boot", example: "2419200" },
  { field: "cpu_pct", type: "0–100", description: "Average CPU utilisation", example: "24.5" },
  { field: "memory_pct", type: "0–100", description: "RAM utilisation", example: "61.2" },
  { field: "disk_pct", type: "0–100", description: "Encrypted storage volume utilisation", example: "38.4" },
  { field: "gpu_pct", type: "0–100 | null", description: "Local GPU utilisation (null on CPU-only boxes)", example: "42.0" },
  { field: "ingest_queue_depth", type: "integer", description: "Count of files currently queued for parsing/OCR", example: "0" },
  { field: "documents_count", type: "integer", description: "Total active document count (count only, no titles)", example: "120" },
  { field: "users_count", type: "integer", description: "Active local user accounts (count only, no names)", example: "28" },
  { field: "questions_today", type: "integer", description: "Questions answered today (count only, no text)", example: "84" },
  { field: "error_counts", type: "Record<code, int>", description: "Machine error codes and occurrences", example: '{"OCR_TIMEOUT": 0}' },
  { field: "last_backup_at", type: "ISO-8601 | null", description: "Timestamp of most recent verified encrypted backup", example: "2026-12-04T02:00:00Z" },
  { field: "licence_id", type: "string", description: "Active offline licence identifier", example: "LIC-HDCCB-2026" },
];
