import { Schema, model, models } from "mongoose";

const marketplaceListingSchema = new Schema(
  {
    seller: { type: Schema.Types.ObjectId, ref: "User", index: true },
    sellerSnapshot: { name: { type: String, required: true }, phone: { type: String, required: true, select: false } },
    material: { type: String, enum: ["pet_plastic", "hdpe_plastic", "mixed_plastic", "paper", "metal", "glass", "organic_compost"], required: true, index: true },
    quantityKg: { type: Number, required: true, min: 1 },
    askingPriceUgxPerKg: { type: Number, required: true, min: 0 },
    divisionId: { type: String, required: true, index: true },
    ward: String,
    location: { type: { type: String, enum: ["Point"], default: "Point" }, coordinates: [Number] },
    pickupRequired: { type: Boolean, default: true },
    availableFrom: { type: Date, default: Date.now },
    status: { type: String, enum: ["draft", "available", "reserved", "collected", "cancelled"], default: "available", index: true },
    photos: { type: [String], default: [] },
  },
  { timestamps: true },
);

marketplaceListingSchema.index({ location: "2dsphere" });
export const MarketplaceListing = models.MarketplaceListing || model("MarketplaceListing", marketplaceListingSchema);
