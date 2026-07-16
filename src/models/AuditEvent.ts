import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IAuditEvent {
  actor?: Types.ObjectId;
  actorRole?: string;
  action: string;
  entityType: string;
  entityId?: string;
  divisionId?: string;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
}

const auditEventSchema = new Schema<IAuditEvent>({
  actor: { type: Schema.Types.ObjectId, ref: "User", index: true },
  actorRole: String,
  action: { type: String, required: true, index: true },
  entityType: { type: String, required: true, index: true },
  entityId: { type: String, index: true },
  divisionId: { type: String, index: true },
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  metadata: Schema.Types.Mixed,
}, { timestamps: true, versionKey: false });
auditEventSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });
export const AuditEvent = (models.AuditEvent as Model<IAuditEvent>) || model<IAuditEvent>("AuditEvent", auditEventSchema);
