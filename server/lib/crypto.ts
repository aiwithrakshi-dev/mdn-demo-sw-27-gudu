/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import crypto from "node:crypto";

const DEFAULT_MASTER_KEY = "gudu-demo-master-key-change-in-production-32b";

function getMasterKeyBuffer(): Buffer {
  const raw = process.env.MASTER_KEY || process.env.JWT_SECRET || DEFAULT_MASTER_KEY;
  return crypto.createHash("sha256").update(raw).digest();
}

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return "[" + value.map(canonicalJson).join(",") + "]";
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return "{" + keys.map(k => JSON.stringify(k) + ":" + canonicalJson(obj[k])).join(",") + "}";
}

export function sha256Hex(input: string | Buffer): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function shortHash(hash: string): string {
  return hash.slice(0, 8);
}

export function randomTokenHex(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function encryptSecret(plaintext: string): string {
  const key = getMasterKeyBuffer();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, encrypted]).toString("base64");
}

export function decryptSecret(ciphertextB64: string): string {
  const key = getMasterKeyBuffer();
  const buf = Buffer.from(ciphertextB64, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const encrypted = buf.subarray(28);
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8");
}

export function generateEd25519KeyPair(): { publicKeyPem: string; privateKeyPem: string } {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519", {
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  return { publicKeyPem: publicKey, privateKeyPem: privateKey };
}

export function signCanonical(payload: unknown, privateKeyPem: string): string {
  const data = Buffer.from(canonicalJson(payload), "utf8");
  const sig = crypto.sign(null, data, privateKeyPem);
  return sig.toString("base64");
}

export function verifyCanonical(payload: unknown, signatureB64: string, publicKeyPem: string): boolean {
  try {
    const data = Buffer.from(canonicalJson(payload), "utf8");
    const sig = Buffer.from(signatureB64, "base64");
    return crypto.verify(null, data, publicKeyPem, sig);
  } catch {
    return false;
  }
}

export function computeAuditHash(prevHash: string, entry: {
  boxId: number;
  actorId: number | null;
  actorEmail: string;
  action: string;
  target: string;
  detail: unknown;
  createdAtIso: string;
}): string {
  return sha256Hex(prevHash + "|" + canonicalJson(entry));
}
