import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { connectToDatabase } from "@/lib/mongodb";
import { User } from "@/models/User";
import { AuditEvent } from "@/models/AuditEvent";
import { z } from "zod";
import { hasDatabaseConfig } from "@/lib/env";
import { findLocalUserById, publicLocalUser, updateLocalUser } from "@/lib/local-users";

export const dynamic = "force-dynamic";
export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ data: null }, { status: 401 });
  if (!hasDatabaseConfig() && session.userId === "local-super-admin") return NextResponse.json({ data: { _id: session.userId, name: process.env.SUPER_ADMIN_NAME || "Arua City System Administrator", email: process.env.SUPER_ADMIN_EMAIL, role: "super_admin", points: 0, badges: [], isActive: true, storage: "local" } });
  if (!hasDatabaseConfig()) {
    const user = await findLocalUserById(session.userId);
    if (!user || !user.isActive) return NextResponse.json({ data: null }, { status: 404 });
    return NextResponse.json({ data: publicLocalUser(user) });
  }
  try {
    await connectToDatabase();
    const user = await User.findById(session.userId).select("name email phone role divisionId ward avatarUrl points badges isActive lastLoginAt").lean();
    if (!user) return NextResponse.json({ data: null }, { status: 404 });
    return NextResponse.json({ data: user });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load account" }, { status: 503 }); }
}

const profileSchema = z.object({ name: z.string().trim().min(2).max(100).optional(), phone: z.string().trim().min(9).max(20).optional(), divisionId: z.enum(["arua-central", "ayivu"]).optional(), ward: z.string().trim().min(2).max(80).optional(), avatarUrl: z.string().url().optional() });
export async function PATCH(request: Request) {
  const session = await getSession(); if (!session) return NextResponse.json({ error: "Authentication required" }, { status: 401 });
  if (!hasDatabaseConfig()) {
    try {
      const input = profileSchema.parse(await request.json());
      const user = await updateLocalUser(session.userId, input);
      return user ? NextResponse.json({ data: publicLocalUser(user) }) : NextResponse.json({ error: "Account not found" }, { status: 404 });
    } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update profile" }, { status: 400 }); }
  }
  try { const input = profileSchema.parse(await request.json()); await connectToDatabase(); const before = await User.findById(session.userId).select("name phone divisionId ward avatarUrl").lean(); const user = await User.findByIdAndUpdate(session.userId, input, { new: true }).select("name email phone role divisionId ward avatarUrl points badges"); if (!user) return NextResponse.json({ error: "Account not found" }, { status: 404 }); await AuditEvent.create({ actor: session.userId, actorRole: session.role, action: "user.profile_updated", entityType: "User", entityId: session.userId, before, after: input }); return NextResponse.json({ data: user }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update profile" }, { status: 400 }); }
}
