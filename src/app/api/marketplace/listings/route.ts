import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import { MarketplaceListing } from "@/models/MarketplaceListing";
import { AuditEvent } from "@/models/AuditEvent";
import { hasDatabaseConfig } from "@/lib/env";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";
import { createLocalListing, listLocalListings, publicListing } from "@/lib/local-marketplace";

const schema = z.object({
  contactName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().min(9).max(20),
  material: z.enum(["pet_plastic", "hdpe_plastic", "mixed_plastic", "paper", "metal", "glass", "organic_compost"]),
  quantityKg: z.number().min(1).max(100000),
  askingPriceUgxPerKg: z.number().min(0),
  divisionId: z.enum(["arua-central", "ayivu"]),
  ward: z.string().trim().min(2).max(80),
  longitude: z.number().min(-180).max(180),
  latitude: z.number().min(-90).max(90),
  pickupRequired: z.boolean().default(true),
  availableFrom: z.coerce.date().optional(),
  photos: z.array(z.string().url()).max(5).default([]),
});

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const material = params.get("material");
    const divisionId = params.get("divisionId");
    if (!hasDatabaseConfig()) {
      const items = await listLocalListings({ material, divisionId });
      return NextResponse.json({ data: items.map(publicListing), storage: "local" });
    }
    await connectToDatabase();
    const filter = { status: "available", ...(material ? { material } : {}), ...(divisionId ? { divisionId } : {}) };
    const listings = await MarketplaceListing.find(filter).select("-sellerSnapshot.phone").populate("seller", "name role divisionId ward averageRating").sort({ createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ data: listings, storage: "mongodb" });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load listings" }, { status: 503 }); }
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`market-listing:${clientAddress(request)}`, 8, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Listing limit reached. Please try again later." }, { status: 429 });
  try {
    const input = schema.parse(await request.json());
    const session = await getSession();
    const common = { seller: session?.userId, sellerSnapshot: { name: input.contactName, phone: input.contactPhone }, material: input.material, quantityKg: input.quantityKg, askingPriceUgxPerKg: input.askingPriceUgxPerKg, divisionId: input.divisionId, ward: input.ward, location: { type: "Point" as const, coordinates: [input.longitude, input.latitude] as [number, number] }, pickupRequired: input.pickupRequired, availableFrom: (input.availableFrom || new Date()).toISOString(), photos: input.photos };
    if (!hasDatabaseConfig()) {
      const listing = await createLocalListing(common);
      return NextResponse.json({ data: publicListing(listing), storage: "local" }, { status: 201 });
    }
    await connectToDatabase();
    const listing = await MarketplaceListing.create({ ...common, availableFrom: input.availableFrom });
    if (session) await AuditEvent.create({ actor: session.userId, actorRole: session.role, action: "marketplace.listing_created", entityType: "MarketplaceListing", entityId: String(listing._id), divisionId: listing.divisionId });
    return NextResponse.json({ data: { ...listing.toObject(), sellerSnapshot: { name: input.contactName } }, storage: "mongodb" }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to publish listing" }, { status: 400 }); }
}
