import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/session";
import { MarketplaceListing } from "@/models/MarketplaceListing";
import { AuditEvent } from "@/models/AuditEvent";
import { hasDatabaseConfig } from "@/lib/env";
import { publicListing, updateLocalListing } from "@/lib/local-marketplace";

const schema = z.object({ status: z.enum(["draft", "available", "reserved", "collected", "cancelled"]).optional(), quantityKg: z.number().min(1).optional(), askingPriceUgxPerKg: z.number().min(0).optional(), availableFrom: z.coerce.date().optional() });
export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireSession();
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const input = schema.parse(await request.json());
    const { id } = await context.params;
    const manager = ["division_admin", "city_admin", "super_admin"].includes(auth.session.role);
    if (!hasDatabaseConfig()) {
      if (!manager) return NextResponse.json({ error: "Management access is required" }, { status: 403 });
      const localInput = {
        quantityKg: input.quantityKg,
        askingPriceUgxPerKg: input.askingPriceUgxPerKg,
        availableFrom: input.availableFrom?.toISOString(),
        status: input.status === "draft" ? undefined : input.status,
      };
      const listing = await updateLocalListing(id, localInput);
      if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
      return NextResponse.json({ data: publicListing(listing), storage: "local" });
    }
    await connectToDatabase();
    const listing = await MarketplaceListing.findById(id);
    if (!listing) return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    if (String(listing.seller) !== auth.session.userId && !manager) return NextResponse.json({ error: "You can only change your own listing" }, { status: 403 });
    const before = listing.toObject();
    Object.assign(listing, input);
    await listing.save();
    await AuditEvent.create({ actor: auth.session.userId, actorRole: auth.session.role, action: "marketplace.listing_updated", entityType: "MarketplaceListing", entityId: id, before, after: input, divisionId: listing.divisionId });
    return NextResponse.json({ data: listing });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update listing" }, { status: 400 }); }
}
