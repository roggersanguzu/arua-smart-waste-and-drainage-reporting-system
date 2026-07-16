import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IRewardLedger {
  user: Types.ObjectId;
  points: number;
  reason: "verified_report" | "resolved_report" | "recycling_pickup" | "community_cleanup" | "adjustment";
  referenceType?: string;
  referenceId?: string;
  note?: string;
  awardedBy?: Types.ObjectId;
}

const rewardLedgerSchema = new Schema<IRewardLedger>({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  points: { type: Number, required: true },
  reason: { type: String, enum: ["verified_report", "resolved_report", "recycling_pickup", "community_cleanup", "adjustment"], required: true },
  referenceType: String,
  referenceId: String,
  note: String,
  awardedBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });
rewardLedgerSchema.index({ user: 1, createdAt: -1 });
rewardLedgerSchema.index({ user: 1, referenceType: 1, referenceId: 1, reason: 1 }, { unique: true, sparse: true });
export const RewardLedger = (models.RewardLedger as Model<IRewardLedger>) || model<IRewardLedger>("RewardLedger", rewardLedgerSchema);
