import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { getSession } from "@/lib/session";
import { PickupRequest } from "@/models/PickupRequest";
import { Notification } from "@/models/Notification";
import { hasDatabaseConfig } from "@/lib/env";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";
import { createLocalPickup, listLocalPickups, publicPickup } from "@/lib/local-marketplace";

const schema = z.object({
  contactName: z.string().trim().min(2).max(100),
  contactPhone: z.string().trim().min(9).max(20),
  listingId: z.string().optional(), buyerId: z.string().optional(),
  material: z.string().min(2).max(80), quantityKg: z.number().min(1).max(100000),
  divisionId: z.enum(["arua-central", "ayivu"]), ward: z.string().trim().min(2).max(80),
  address: z.string().trim().min(3).max(200), longitude: z.number().min(-180).max(180), latitude: z.number().min(-90).max(90),
  preferredDate: z.coerce.date(), notes: z.string().trim().max(500).optional(),
});
const code = () => `PUP-${new Date().getFullYear()}-${crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase()}`;

export async function GET() {
  try {
    if (!hasDatabaseConfig()) return NextResponse.json({ data: (await listLocalPickups()).map(publicPickup), storage: "local" });
    await connectToDatabase();
    const data = await PickupRequest.find({ status: { $in: ["requested", "accepted", "scheduled"] } }).select("material quantityKg divisionId ward preferredDate status collectionCode createdAt").sort({ preferredDate: 1 }).limit(100).lean();
    return NextResponse.json({ data, storage: "mongodb" });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load pickups" }, { status: 503 }); }
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`market-pickup:${clientAddress(request)}`, 8, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Pickup request limit reached. Please try again later." }, { status: 429 });
  try {
    const input = schema.parse(await request.json());
    const session = await getSession();
    const common = { requester: session?.userId, requesterSnapshot: { name: input.contactName, phone: input.contactPhone }, listingId: input.listingId, material: input.material, quantityKg: input.quantityKg, divisionId: input.divisionId, ward: input.ward, address: input.address, location: { type: "Point" as const, coordinates: [input.longitude, input.latitude] as [number, number] }, preferredDate: input.preferredDate.toISOString(), notes: input.notes };
    if (!hasDatabaseConfig()) {
      const pickup = await createLocalPickup(common);
      return NextResponse.json({ data: { ...publicPickup(pickup), collectionCode: pickup.collectionCode }, storage: "local" }, { status: 201 });
    }
    await connectToDatabase();
    const pickup = await PickupRequest.create({ requester: session?.userId, requesterSnapshot: common.requesterSnapshot, listing: input.listingId, buyer: input.buyerId, material: input.material, quantityKg: input.quantityKg, divisionId: input.divisionId, ward: input.ward, address: input.address, location: common.location, preferredDate: input.preferredDate, notes: input.notes, collectionCode: code() });
    if (input.buyerId) await Notification.create({ user: input.buyerId, title: "New recycling pickup request", message: `${input.quantityKg} kg of ${input.material} is available in ${input.ward}.`, type: "marketplace", link: "/portal" });
    return NextResponse.json({ data: { _id: pickup._id, material: pickup.material, quantityKg: pickup.quantityKg, status: pickup.status, collectionCode: pickup.collectionCode }, storage: "mongodb" }, { status: 201 });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to request pickup" }, { status: 400 }); }
}
