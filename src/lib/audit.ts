import { db } from "./db";

export async function audit(
  userId: string | null,
  action: string,
  entity?: string,
  entityId?: string,
  detail?: string
) {
  try {
    await db.auditLog.create({
      data: { userId: userId || undefined, action, entity, entityId, detail },
    });
  } catch (e) {
    console.error("audit log failed", e);
  }
}
