import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IVehicle {
  registration: string;
  label: string;
  type: "garbage_truck" | "tipper" | "drainage_jetter" | "motorcycle" | "pickup";
  divisionId: string;
  status: "available" | "on_route" | "maintenance" | "offline";
  assignedTeam?: Types.ObjectId;
  currentLocation?: { type: "Point"; coordinates: [number, number] };
  fuelPercent: number;
  odometerKm: number;
  nextServiceAtKm?: number;
  lastTelemetryAt?: Date;
}

const vehicleSchema = new Schema<IVehicle>({
  registration: { type: String, required: true, unique: true, uppercase: true, index: true },
  label: { type: String, required: true },
  type: { type: String, enum: ["garbage_truck", "tipper", "drainage_jetter", "motorcycle", "pickup"], required: true },
  divisionId: { type: String, required: true, index: true },
  status: { type: String, enum: ["available", "on_route", "maintenance", "offline"], default: "available", index: true },
  assignedTeam: { type: Schema.Types.ObjectId, ref: "Team" },
  currentLocation: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: [Number] },
  fuelPercent: { type: Number, default: 100, min: 0, max: 100 },
  odometerKm: { type: Number, default: 0 },
  nextServiceAtKm: Number,
  lastTelemetryAt: Date,
}, { timestamps: true });
vehicleSchema.index({ currentLocation: "2dsphere" });
export const Vehicle = (models.Vehicle as Model<IVehicle>) || model<IVehicle>("Vehicle", vehicleSchema);
