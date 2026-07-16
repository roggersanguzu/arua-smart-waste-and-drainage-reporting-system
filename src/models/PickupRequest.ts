import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IPickupRequest {
  requester?: Types.ObjectId;
  requesterSnapshot: { name: string; phone: string };
  listing?: Types.ObjectId;
  buyer?: Types.ObjectId;
  material: string;
  quantityKg: number;
  divisionId: string;
  ward: string;
  address: string;
  location: { type: "Point"; coordinates: [number, number] };
  preferredDate: Date;
  status: "requested" | "accepted" | "scheduled" | "collected" | "cancelled";
  agreedPriceUgxPerKg?: number;
  collectionCode: string;
  notes?: string;
}

const pickupRequestSchema = new Schema<IPickupRequest>({
  requester: { type: Schema.Types.ObjectId, ref: "User", index: true },
  requesterSnapshot: { name: { type: String, required: true }, phone: { type: String, required: true, select: false } },
  listing: { type: Schema.Types.ObjectId, ref: "MarketplaceListing" },
  buyer: { type: Schema.Types.ObjectId, ref: "User", index: true },
  material: { type: String, required: true, index: true },
  quantityKg: { type: Number, required: true, min: 1 },
  divisionId: { type: String, required: true, index: true },
  ward: { type: String, required: true },
  address: { type: String, required: true },
  location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: { type: [Number], required: true } },
  preferredDate: { type: Date, required: true, index: true },
  status: { type: String, enum: ["requested", "accepted", "scheduled", "collected", "cancelled"], default: "requested", index: true },
  agreedPriceUgxPerKg: Number,
  collectionCode: { type: String, required: true, unique: true, index: true },
  notes: String,
}, { timestamps: true });
pickupRequestSchema.index({ location: "2dsphere" });
export const PickupRequest = (models.PickupRequest as Model<IPickupRequest>) || model<IPickupRequest>("PickupRequest", pickupRequestSchema);
