import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ITeam {
  name: string;
  code: string;
  divisionId: string;
  specialisation: "drainage" | "waste" | "hazardous" | "inspection" | "recycling";
  members: Types.ObjectId[];
  lead?: Types.ObjectId;
  status: "available" | "assigned" | "offline";
  currentLocation?: { type: "Point"; coordinates: [number, number] };
  activeReport?: Types.ObjectId;
  shift: { startsAt: string; endsAt: string };
  completedThisMonth: number;
  averageRating: number;
}

const teamSchema = new Schema<ITeam>({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true, index: true },
  divisionId: { type: String, required: true, index: true },
  specialisation: { type: String, enum: ["drainage", "waste", "hazardous", "inspection", "recycling"], required: true, index: true },
  members: [{ type: Schema.Types.ObjectId, ref: "User" }],
  lead: { type: Schema.Types.ObjectId, ref: "User" },
  status: { type: String, enum: ["available", "assigned", "offline"], default: "available", index: true },
  currentLocation: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: [Number] },
  activeReport: { type: Schema.Types.ObjectId, ref: "Report" },
  shift: { startsAt: { type: String, default: "07:30" }, endsAt: { type: String, default: "17:30" } },
  completedThisMonth: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
}, { timestamps: true });
teamSchema.index({ currentLocation: "2dsphere" });
export const Team = (models.Team as Model<ITeam>) || model<ITeam>("Team", teamSchema);
