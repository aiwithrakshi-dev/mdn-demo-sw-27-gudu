/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import {
  boolean,
  int,
  json,
  longtext,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// Keep starter users table untouched to avoid destructive rename migrations
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/* ============================================================================
 * FLEET CONSOLE TABLES (Zero box content — numbers, versions & signed metadata)
 * ============================================================================ */

export const orgs = mysqlTable("orgs", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 180 }).notNull(),
  sector: varchar("sector", { length: 80 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  contactName: varchar("contactName", { length: 120 }).notNull(),
  contactEmail: varchar("contactEmail", { length: 180 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const sites = mysqlTable("sites", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  city: varchar("city", { length: 80 }).notNull(),
  connectivity: mysqlEnum("connectivity", ["connected", "air_gapped"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const consoleUsers = mysqlTable("console_users", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId"), // null for Gudu admin/support
  email: varchar("email", { length: 180 }).notNull().unique(),
  name: varchar("name", { length: 140 }).notNull(),
  passwordHash: varchar("passwordHash", { length: 120 }).notNull(),
  role: mysqlEnum("role", [
    "gudu_admin",
    "gudu_support",
    "customer_it_admin",
    "customer_viewer",
  ]).notNull(),
  failedAttempts: int("failedAttempts").default(0).notNull(),
  lockedUntil: timestamp("lockedUntil"),
  lastSignedIn: timestamp("lastSignedIn"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const consoleSessions = mysqlTable("console_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  stepUpUntil: timestamp("stepUpUntil"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const invites = mysqlTable("invites", {
  id: int("id").autoincrement().primaryKey(),
  scope: mysqlEnum("scope", ["console", "box"]).notNull(),
  orgId: int("orgId"),
  boxId: int("boxId"),
  email: varchar("email", { length: 180 }).notNull(),
  role: varchar("role", { length: 48 }).notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const passwordResets = mysqlTable("password_resets", {
  id: int("id").autoincrement().primaryKey(),
  scope: mysqlEnum("scope", ["console", "box"]).notNull(),
  boxId: int("boxId"),
  email: varchar("email", { length: 180 }).notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const outbox = mysqlTable("outbox", {
  id: int("id").autoincrement().primaryKey(),
  toEmail: varchar("toEmail", { length: 180 }).notNull(),
  subject: varchar("subject", { length: 220 }).notNull(),
  bodyText: text("bodyText").notNull(),
  actionLink: varchar("actionLink", { length: 320 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const signingKeys = mysqlTable("signing_keys", {
  id: int("id").autoincrement().primaryKey(),
  keyId: varchar("keyId", { length: 48 }).notNull().unique(),
  purpose: mysqlEnum("purpose", ["release", "licence"]).notNull(),
  publicKeyPem: text("publicKeyPem").notNull(),
  encryptedPrivateKey: text("encryptedPrivateKey").notNull(),
  status: mysqlEnum("status", ["active", "rotated", "revoked"]).default("active").notNull(),
  rotatedAt: timestamp("rotatedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const hardwareSizes = mysqlTable("hardware_sizes", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  cpuSpec: varchar("cpuSpec", { length: 120 }).notNull(),
  ramGb: int("ramGb").notNull(),
  gpuSpec: varchar("gpuSpec", { length: 140 }).notNull(),
  vramGb: int("vramGb").notNull(),
  storageSpec: varchar("storageSpec", { length: 120 }).notNull(),
  recommendedSeats: varchar("recommendedSeats", { length: 64 }).notNull(),
  notes: text("notes").notNull(),
});

export const modelCatalog = mysqlTable("model_catalog", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  maker: varchar("maker", { length: 100 }).notNull(),
  role: mysqlEnum("role", ["chat", "embedding"]).notNull(),
  paramsLabel: varchar("paramsLabel", { length: 48 }).notNull(),
  licenceName: varchar("licenceName", { length: 120 }).notNull(),
  licenceUrl: varchar("licenceUrl", { length: 255 }).notNull(),
  languages: json("languages").$type<string[]>().notNull(),
  contextLength: int("contextLength").notNull(),
  minVramGb: int("minVramGb").notNull(),
  servingNotes: text("servingNotes").notNull(),
});

export const devices = mysqlTable("devices", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  siteId: int("siteId").notNull(),
  serial: varchar("serial", { length: 48 }).notNull().unique(),
  label: varchar("label", { length: 140 }).notNull(),
  boxSlug: varchar("boxSlug", { length: 64 }), // links to virtual demo box if applicable
  hardwareSizeCode: varchar("hardwareSizeCode", { length: 32 }).notNull(),
  mode: mysqlEnum("mode", ["connected", "air_gapped"]).notNull(),
  publicKeyPem: text("publicKeyPem").notNull(),
  version: varchar("version", { length: 32 }).notNull(),
  ring: mysqlEnum("ring", ["internal", "canary", "general"]).default("general").notNull(),
  healthState: mysqlEnum("healthState", ["healthy", "degraded", "silent", "air_gapped"]).notNull(),
  lastSeenAt: timestamp("lastSeenAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const heartbeats = mysqlTable("heartbeats", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull(),
  orgId: int("orgId").notNull(),
  source: mysqlEnum("source", ["online", "status_file"]).notNull(),
  payload: json("payload").$type<Record<string, unknown>>().notNull(),
  signature: text("signature").notNull(),
  receivedAt: timestamp("receivedAt").defaultNow().notNull(),
});

export const licences = mysqlTable("licences", {
  id: int("id").autoincrement().primaryKey(),
  licenceId: varchar("licenceId", { length: 48 }).notNull().unique(),
  orgId: int("orgId").notNull(),
  deviceId: int("deviceId").notNull(),
  tier: mysqlEnum("tier", ["branch", "institution", "enterprise"]).notNull(),
  seats: int("seats").notNull(),
  features: json("features").$type<string[]>().notNull(),
  validFrom: timestamp("validFrom").notNull(),
  validUntil: timestamp("validUntil").notNull(),
  keyId: varchar("keyId", { length: 48 }).notNull(),
  signedFile: text("signedFile").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const releases = mysqlTable("releases", {
  id: int("id").autoincrement().primaryKey(),
  version: varchar("version", { length: 32 }).notNull().unique(),
  minFromVersion: varchar("minFromVersion", { length: 32 }).notNull(),
  notesMd: text("notesMd").notNull(),
  manifest: json("manifest").$type<Record<string, unknown>>().notNull(),
  signature: text("signature").notNull(),
  keyId: varchar("keyId", { length: 48 }).notNull(),
  sizeBytes: int("sizeBytes").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rollouts = mysqlTable("rollouts", {
  id: int("id").autoincrement().primaryKey(),
  releaseId: int("releaseId").notNull(),
  ring: mysqlEnum("ring", ["internal", "canary", "general"]).notNull(),
  status: mysqlEnum("status", ["active", "paused", "completed", "aborted"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const rolloutTargets = mysqlTable("rollout_targets", {
  id: int("id").autoincrement().primaryKey(),
  rolloutId: int("rolloutId").notNull(),
  deviceId: int("deviceId").notNull(),
  orgId: int("orgId").notNull(),
  windowStart: timestamp("windowStart"),
  windowEnd: timestamp("windowEnd"),
  approvedByEmail: varchar("approvedByEmail", { length: 180 }),
  status: mysqlEnum("status", [
    "pending_approval",
    "approved",
    "applying",
    "applied",
    "failed",
    "rolled_back",
  ]).default("pending_approval").notNull(),
  resultMessage: text("resultMessage"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const installCodes = mysqlTable("install_codes", {
  id: int("id").autoincrement().primaryKey(),
  deviceId: int("deviceId").notNull(),
  releaseId: int("releaseId").notNull(),
  codeDisplay: varchar("codeDisplay", { length: 32 }).notNull(),
  codeHash: varchar("codeHash", { length: 64 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const tickets = mysqlTable("tickets", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  deviceId: int("deviceId"),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").notNull(),
  status: mysqlEnum("status", ["open", "in_progress", "resolved"]).default("open").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high"]).default("normal").notNull(),
  createdByEmail: varchar("createdByEmail", { length: 180 }).notNull(),
  diagnosticPayload: json("diagnosticPayload").$type<Record<string, unknown> | null>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export const alerts = mysqlTable("alerts", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId").notNull(),
  deviceId: int("deviceId"),
  severity: mysqlEnum("severity", ["info", "warn", "danger"]).notNull(),
  code: varchar("code", { length: 48 }).notNull(),
  message: varchar("message", { length: 260 }).notNull(),
  acknowledgedAt: timestamp("acknowledgedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const consoleAuditLog = mysqlTable("console_audit_log", {
  id: int("id").autoincrement().primaryKey(),
  orgId: int("orgId"),
  actorEmail: varchar("actorEmail", { length: 180 }).notNull(),
  action: varchar("action", { length: 80 }).notNull(),
  target: varchar("target", { length: 160 }).notNull(),
  detail: json("detail").$type<Record<string, unknown>>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const videos = mysqlTable("videos", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  kind: mysqlEnum("kind", ["product_film", "chapter_clip"]).notNull(),
  chapterNumber: int("chapterNumber"),
  title: varchar("title", { length: 180 }).notNull(),
  durationSec: int("durationSec").notNull(),
  mp4Url: varchar("mp4Url", { length: 320 }).notNull(),
  mp4720Url: varchar("mp4720Url", { length: 320 }),
  webmUrl: varchar("webmUrl", { length: 320 }),
  posterUrl: varchar("posterUrl", { length: 320 }),
  captionsVtt: text("captionsVtt"),
  chaptersJson: json("chaptersJson").$type<Array<{ num: string; title: string; startSec: number; endSec: number }>>(),
  transcriptMd: longtext("transcriptMd"),
  syncPassed: boolean("syncPassed").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

/* ============================================================================
 * PRIVATE AI BOX TABLES (Scoped strictly by boxId; console never queries these)
 * ============================================================================ */

export const boxes = mysqlTable("boxes", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 64 }).notNull().unique(),
  serial: varchar("serial", { length: 48 }).notNull().unique(),
  orgName: varchar("orgName", { length: 180 }).notNull(),
  siteName: varchar("siteName", { length: 140 }).notNull(),
  mode: mysqlEnum("mode", ["connected", "air_gapped"]).notNull(),
  version: varchar("version", { length: 32 }).notNull(),
  answerMode: mysqlEnum("answerMode", ["local", "standin", "extractive"]).default("standin").notNull(),
  telemetryEnabled: boolean("telemetryEnabled").default(true).notNull(),
  storeQuestionTextInAudit: boolean("storeQuestionTextInAudit").default(true).notNull(),
  standingNotice: text("standingNotice"),
  licenceJson: text("licenceJson").notNull(),
  privateKeyEncrypted: text("privateKeyEncrypted").notNull(),
  publicKeyPem: text("publicKeyPem").notNull(),
  settings: json("settings").$type<Record<string, unknown>>().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const boxUsers = mysqlTable("box_users", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  email: varchar("email", { length: 180 }).notNull(),
  name: varchar("name", { length: 140 }).notNull(),
  passwordHash: varchar("passwordHash", { length: 120 }).notNull(),
  role: mysqlEnum("role", ["box_admin", "collection_manager", "member", "auditor"]).notNull(),
  department: varchar("department", { length: 80 }).notNull(),
  failedAttempts: int("failedAttempts").default(0).notNull(),
  lockedUntil: timestamp("lockedUntil"),
  lastSignedIn: timestamp("lastSignedIn"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const boxSessions = mysqlTable("box_sessions", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  userId: int("userId").notNull(),
  tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
  stepUpUntil: timestamp("stepUpUntil"),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const groups = mysqlTable("groups", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  description: varchar("description", { length: 240 }).notNull(),
});

export const groupMembers = mysqlTable("group_members", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  groupId: int("groupId").notNull(),
  userId: int("userId").notNull(),
});

export const collections = mysqlTable("collections", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  slug: varchar("slug", { length: 80 }).notNull(),
  name: varchar("name", { length: 140 }).notNull(),
  description: text("description").notNull(),
  languages: json("languages").$type<string[]>().notNull(),
  retentionDays: int("retentionDays").default(2555).notNull(),
  legalHold: boolean("legalHold").default(false).notNull(),
  restricted: boolean("restricted").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const collectionGrants = mysqlTable("collection_grants", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  collectionId: int("collectionId").notNull(),
  groupId: int("groupId").notNull(),
  level: mysqlEnum("level", ["reader", "editor", "manager"]).notNull(),
});

export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  collectionId: int("collectionId").notNull(),
  title: varchar("title", { length: 320 }).notNull(),
  filename: varchar("filename", { length: 260 }).notNull(),
  mime: varchar("mime", { length: 100 }).notNull(),
  language: varchar("language", { length: 16 }).default("en").notNull(),
  pages: int("pages").default(1).notNull(),
  sha256: varchar("sha256", { length: 64 }).notNull(),
  version: int("version").default(1).notNull(),
  supersedesId: int("supersedesId"),
  isLatest: boolean("isLatest").default(true).notNull(),
  ocrApplied: boolean("ocrApplied").default(false).notNull(),
  status: mysqlEnum("status", ["queued", "parsing", "ocr", "embedding", "ready", "failed"]).default("ready").notNull(),
  error: text("error"),
  uploadedByEmail: varchar("uploadedByEmail", { length: 180 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const chunks = mysqlTable("chunks", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  collectionId: int("collectionId").notNull(),
  documentId: int("documentId").notNull(),
  pageFrom: int("pageFrom").default(1).notNull(),
  pageTo: int("pageTo").default(1).notNull(),
  headingPath: varchar("headingPath", { length: 260 }).notNull(),
  text: text("text").notNull(),
  language: varchar("language", { length: 16 }).default("en").notNull(),
  tokens: int("tokens").default(120).notNull(),
  embedding: json("embedding").$type<number[]>().notNull(),
});

export const chats = mysqlTable("chats", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  userId: int("userId").notNull(),
  title: varchar("title", { length: 240 }).notNull(),
  language: varchar("language", { length: 16 }).default("en").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export interface CitationItem {
  index: number;
  documentId: number;
  documentTitle: string;
  version: number;
  pageFrom: number;
  pageTo: number;
  headingPath: string;
  snippet: string;
  collectionName: string;
}

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  chatId: int("chatId").notNull(),
  role: mysqlEnum("role", ["user", "assistant"]).notNull(),
  content: longtext("content").notNull(),
  citations: json("citations").$type<CitationItem[]>(),
  answerMode: mysqlEnum("answerMode", ["local", "standin", "extractive"]),
  modelName: varchar("modelName", { length: 120 }),
  notFound: boolean("notFound").default(false).notNull(),
  latencyMs: int("latencyMs"),
  feedback: mysqlEnum("feedback", ["up", "down"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const promptTemplates = mysqlTable("prompt_templates", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  collectionSlug: varchar("collectionSlug", { length: 80 }),
  promptText: text("promptText").notNull(),
  language: varchar("language", { length: 16 }).default("en").notNull(),
});

export const installedModels = mysqlTable("installed_models", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  slug: varchar("slug", { length: 64 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  role: mysqlEnum("role", ["chat", "embedding"]).notNull(),
  licenceName: varchar("licenceName", { length: 120 }).notNull(),
  licenceAcceptedAt: timestamp("licenceAcceptedAt"),
  endpoint: varchar("endpoint", { length: 240 }).notNull(),
  status: mysqlEnum("status", ["active", "standby", "unaccepted"]).default("standby").notNull(),
});

export const boxAudit = mysqlTable("box_audit", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  actorId: int("actorId"),
  actorEmail: varchar("actorEmail", { length: 180 }).notNull(),
  action: varchar("action", { length: 80 }).notNull(),
  target: varchar("target", { length: 200 }).notNull(),
  detail: json("detail").$type<Record<string, unknown>>(),
  prevHash: varchar("prevHash", { length: 64 }).notNull(),
  hash: varchar("hash", { length: 64 }).notNull(),
  createdAtIso: varchar("createdAtIso", { length: 40 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const telemetryLog = mysqlTable("telemetry_log", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  payload: json("payload").$type<Record<string, unknown>>().notNull(),
  signature: text("signature").notNull(),
  status: mysqlEnum("status", ["sent", "exported_status_file", "blocked"]).notNull(),
  sentAt: timestamp("sentAt").defaultNow().notNull(),
});

export const backups = mysqlTable("backups", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  filename: varchar("filename", { length: 180 }).notNull(),
  sizeBytes: int("sizeBytes").notNull(),
  sha256: varchar("sha256", { length: 64 }).notNull(),
  encryptedPayload: longtext("encryptedPayload"),
  status: mysqlEnum("status", ["verified", "restored", "failed"]).default("verified").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const appliedUpdates = mysqlTable("applied_updates", {
  id: int("id").autoincrement().primaryKey(),
  boxId: int("boxId").notNull(),
  version: varchar("version", { length: 32 }).notNull(),
  previousVersion: varchar("previousVersion", { length: 32 }).notNull(),
  manifestHash: varchar("manifestHash", { length: 64 }).notNull(),
  keyId: varchar("keyId", { length: 48 }).notNull(),
  method: mysqlEnum("method", ["online", "air_gapped_usb"]).notNull(),
  result: mysqlEnum("result", ["applied", "rolled_back", "refused"]).notNull(),
  detail: text("detail").notNull(),
  appliedAt: timestamp("appliedAt").defaultNow().notNull(),
});
