import { Schema, model, models, type Model, type Types } from "mongoose";
import { REPORT_STATUSES, REPORT_TYPES } from "@/domain/arua";

export interface IReport {
  trackingCode: string;
  reporter?: Types.ObjectId;
  reporterSnapshot: { name: string; phone: string; email?: string };
  type: (typeof REPORT_TYPES)[number]["value"];
  severity: "low" | "medium" | "high" | "critical";
  description: string;
  status: (typeof REPORT_STATUSES)[number];
  divisionId: string;
  ward: string;
  address: string;
  location: { type: "Point"; coordinates: [number, number] };
  nearbyLandmark: string;
  media: { url: string; publicId: string; resourceType: "image" | "video" }[];
  priority: { score: number; band: string };
  assignedTeam?: Types.ObjectId;
  statusHistory: { status: string; at: Date; note?: string; actor?: Types.ObjectId }[];
  consentToContact: boolean;
  verifiedAt?: Date;
  resolvedAt?: Date;
  closedAt?: Date;
  slaDueAt: Date;
}

const reportSchema = new Schema<IReport>(
  {
    trackingCode: { type: String, required: true, unique: true, index: true },
    reporter: { type: Schema.Types.ObjectId, ref: "User", index: true },
    reporterSnapshot: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: String,
    },
    type: { type: String, enum: REPORT_TYPES.map((item) => item.value), required: true, index: true },
    severity: { type: String, enum: ["low", "medium", "high", "critical"], required: true },
    description: { type: String, required: true },
    status: { type: String, enum: REPORT_STATUSES, default: "reported", index: true },
    divisionId: { type: String, required: true, index: true },
    ward: { type: String, required: true, index: true },
    address: { type: String, required: true },
    location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], required: true } },
    nearbyLandmark: { type: String, default: "none" },
    media: { type: [{ url: String, publicId: String, resourceType: { type: String, enum: ["image", "video"], default: "image" } }], default: [] },
    priority: { score: { type: Number, required: true, index: true }, band: { type: String, required: true, index: true } },
    assignedTeam: { type: Schema.Types.ObjectId, ref: "Team", index: true },
    statusHistory: { type: [{ status: String, at: Date, note: String, actor: { type: Schema.Types.ObjectId, ref: "User" } }], default: [] },
    consentToContact: { type: Boolean, default: true },
    verifiedAt: Date,
    resolvedAt: Date,
    closedAt: Date,
    slaDueAt: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

reportSchema.index({ location: "2dsphere" });
reportSchema.index({ divisionId: 1, status: 1, "priority.score": -1 });

export const Report = (models.Report as Model<IReport>) || model<IReport>("Report", reportSchema);
