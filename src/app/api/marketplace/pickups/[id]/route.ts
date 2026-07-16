import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/session";
import { PickupRequest } from "@/models/PickupRequest";
import { MarketplaceListing } from "@/models/MarketplaceListing";
import { RewardLedger } from "@/models/RewardLedger";
import { User } from "@/models/User";
import { Notification } from "@/models/Notification";
import { AuditEvent } from "@/models/AuditEvent";
import { hasDatabaseConfig } from "@/lib/env";
import { publicPickup, updateLocalPickup } from "@/lib/local-marketplace";

const schema = z.object({ status: z.enum(["requested", "accepted", "scheduled", "collected", "cancelled"]), agreedPriceUgxPerKg: z.number().min(0).optional(), notes: z.string().max(500).optional() });
const allowed: Record<string,string[]> = { requested:["accepted","cancelled"], accepted:["scheduled","cancelled"], scheduled:["collected","cancelled"], collected:[], cancelled:[] };
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireSession();
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const input = schema.parse(await request.json());
    const { id } = await context.params;
    const manager = ["division_admin", "city_admin", "super_admin"].includes(auth.session.role);
    if (!hasDatabaseConfig()) {
      if (!manager) return NextResponse.json({ error: "Management access is required" }, { status: 403 });
      const pickup = await updateLocalPickup(id, { status: input.status, notes: input.notes });
      if (!pickup) return NextResponse.json({ error: "Pickup request not found" }, { status: 404 });
      return NextResponse.json({ data: publicPickup(pickup), storage: "local" });
    }
    await connectToDatabase();
    const pickup = await PickupRequest.findById(id);
    if (!pickup) return NextResponse.json({ error: "Pickup request not found" }, { status: 404 });
    const requester = pickup.requester && String(pickup.requester) === auth.session.userId;
    const buyer = pickup.buyer && String(pickup.buyer) === auth.session.userId;
    if (!requester && !buyer && !manager) return NextResponse.json({ error: "You do not have access to this pickup" }, { status: 403 });
    if (!allowed[pickup.status].includes(input.status)) throw new Error(`Pickup cannot move from ${pickup.status} to ${input.status}`);
    const before = pickup.toObject();
    pickup.status = input.status;
    if (input.agreedPriceUgxPerKg !== undefined) pickup.agreedPriceUgxPerKg = input.agreedPriceUgxPerKg;
    if (input.notes) pickup.notes = input.notes;
    await pickup.save();
    if (input.status === "collected") {
      if (pickup.listing) await MarketplaceListing.updateOne({ _id: pickup.listing }, { status: "collected" });
      if (pickup.requester) {
        const exists = await RewardLedger.exists({ user: pickup.requester, referenceType: "PickupRequest", referenceId: id, reason: "recycling_pickup" });
        if (!exists) {
          const points = Math.min(250, Math.max(20, Math.round(pickup.quantityKg)));
          await RewardLedger.create({ user: pickup.requester, points, reason: "recycling_pickup", referenceType: "PickupRequest", referenceId: id, awardedBy: auth.session.userId });
          await User.updateOne({ _id: pickup.requester }, { $inc: { points } });
        }
      }
    }
    if (pickup.requester) await Notification.create({ user: pickup.requester, title: `Pickup ${pickup.collectionCode} updated`, message: `Your recycling pickup is now ${input.status}.`, type: "marketplace", link: "/?section=marketplace" });
    await AuditEvent.create({ actor: auth.session.userId, actorRole: auth.session.role, action: "pickup.status_changed", entityType: "PickupRequest", entityId: id, before, after: pickup.toObject(), divisionId: pickup.divisionId });
    return NextResponse.json({ data: pickup });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update pickup" }, { status: 400 }); }
}
