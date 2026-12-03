import { db } from "@/lib/db";

export function audit(actor: string, entity: string, entityId: string, action: string, detail?: string) {
  return db.auditLog.create({ data: { actor, entity, entityId, action, detail } });
}
