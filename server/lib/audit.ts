/*!
 * Gudu · Design & developed by mydesignnexus — https://www.mydesignnexus.in/
 * mydesignnexus
 */

import { asc, desc, eq } from "drizzle-orm";
import { boxAudit } from "../../drizzle/schema";
import { getDb } from "../db";
import { computeAuditHash } from "./crypto";

const GENESIS_HASH = "0".repeat(64);

export async function appendBoxAudit(params: {
  boxId: number;
  actorId: number | null;
  actorEmail: string;
  action: string;
  target: string;
  detail?: Record<string, unknown>;
  createdAtIso?: string;
}): Promise<{ id: number; hash: string }> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const latest = await db
    .select({ hash: boxAudit.hash })
    .from(boxAudit)
    .where(eq(boxAudit.boxId, params.boxId))
    .orderBy(desc(boxAudit.id))
    .limit(1);

  const prevHash = latest[0]?.hash ?? GENESIS_HASH;
  const createdAtIso = params.createdAtIso ?? new Date().toISOString();
  const detail = params.detail ?? {};

  const hash = computeAuditHash(prevHash, {
    boxId: params.boxId,
    actorId: params.actorId,
    actorEmail: params.actorEmail,
    action: params.action,
    target: params.target,
    detail,
    createdAtIso,
  });

  const [inserted] = await db.insert(boxAudit).values({
    boxId: params.boxId,
    actorId: params.actorId,
    actorEmail: params.actorEmail,
    action: params.action,
    target: params.target,
    detail,
    prevHash,
    hash,
    createdAtIso,
  });

  return { id: Number(inserted.insertId), hash };
}

export async function verifyBoxAuditChain(boxId: number): Promise<{
  verified: boolean;
  totalRecords: number;
  headHash: string | null;
  firstBrokenId: number | null;
  reason: string | null;
}> {
  const db = await getDb();
  if (!db) throw new Error("Database unavailable");

  const rows = await db
    .select()
    .from(boxAudit)
    .where(eq(boxAudit.boxId, boxId))
    .orderBy(asc(boxAudit.id));

  let expectedPrev = GENESIS_HASH;
  for (const row of rows) {
    if (row.prevHash !== expectedPrev) {
      return {
        verified: false,
        totalRecords: rows.length,
        headHash: rows[rows.length - 1]?.hash ?? null,
        firstBrokenId: row.id,
        reason: `Record #${row.id} prevHash mismatch (expected ${expectedPrev.slice(0, 8)}, found ${row.prevHash.slice(0, 8)})`,
      };
    }
    const recomputed = computeAuditHash(row.prevHash, {
      boxId: row.boxId,
      actorId: row.actorId,
      actorEmail: row.actorEmail,
      action: row.action,
      target: row.target,
      detail: row.detail ?? {},
      createdAtIso: row.createdAtIso,
    });
    if (recomputed !== row.hash) {
      return {
        verified: false,
        totalRecords: rows.length,
        headHash: rows[rows.length - 1]?.hash ?? null,
        firstBrokenId: row.id,
        reason: `Record #${row.id} content hash mismatch (possible tampering)`,
      };
    }
    expectedPrev = row.hash;
  }

  return {
    verified: true,
    totalRecords: rows.length,
    headHash: rows[rows.length - 1]?.hash ?? null,
    firstBrokenId: null,
    reason: null,
  };
}
