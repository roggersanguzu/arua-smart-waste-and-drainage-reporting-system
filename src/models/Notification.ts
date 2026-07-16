import { Schema, model, models, type Model, type Types } from "mongoose";

export interface INotification {
  user: Types.ObjectId;
  channel: "in_app" | "email" | "sms" | "push";
  title: string;
  message: string;
  link?: string;
  type: "report" | "assignment" | "marketplace" | "reward" | "system";
  readAt?: Date;
  deliveredAt?: Date;
}

const notificationSchema = new Schema<INotification>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  channel: { type: String, enum: ["in_app", "email", "sms", "push"], default: "in_app" },
  title: { type: String, required: true },
  message: { type: String, required: true },
  link: String,
  type: { type: String, enum: ["report", "assignment", "marketplace", "reward", "system"], default: "system" },
  readAt: Date,
  deliveredAt: Date,
}, { timestamps: true });
notificationSchema.index({ user: 1, readAt: 1, createdAt: -1 });
export const Notification = (models.Notification as Model<INotification>) || model<INotification>("Notification", notificationSchema);
