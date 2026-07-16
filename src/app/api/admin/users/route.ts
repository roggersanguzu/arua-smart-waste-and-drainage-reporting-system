import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession, SYSTEM_ROLES } from "@/lib/session";
import { User } from "@/models/User";
import { USER_ROLES } from "@/domain/arua";
import { AuditEvent } from "@/models/AuditEvent";
import { hashPassword } from "@/lib/auth";
import { hasDatabaseConfig } from "@/lib/env";
import { createLocalUser, listLocalUsers, publicLocalUser, updateLocalUser } from "@/lib/local-users";

const divisions = ["arua-central", "ayivu"] as const;
const staffRoles = ["field_officer", "division_admin", "collector", "recycler", "city_admin", "super_admin"] as const;
const createSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().email(),
  phone: z.string().trim().min(9).max(20).optional().or(z.literal("")),
  password: z.string().min(10).max(128),
  role: z.enum(staffRoles),
  divisionId: z.enum(divisions).optional(),
  ward: z.string().trim().max(80).optional(),
});
const patchSchema = z.object({ userId: z.string(), role: z.enum(USER_ROLES), divisionId: z.enum(divisions).optional(), isActive: z.boolean().optional() });

function canManageRole(actorRole: string, targetRole: string) {
  if (actorRole === "super_admin") return true;
  return !["city_admin", "super_admin"].includes(targetRole);
}

function localSuperAdmin() {
  return {
    _id: "local-super-admin",
    name: process.env.SUPER_ADMIN_NAME || "Arua City System Administrator",
    email: process.env.SUPER_ADMIN_EMAIL,
    role: "super_admin",
    points: 0,
    badges: [],
    isActive: true,
    createdAt: new Date(0).toISOString(),
    storage: "environment",
  };
}

export async function GET(request: Request) {
  const auth = await requireSession(SYSTEM_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const query = new URL(request.url).searchParams.get("q")?.trim().toLowerCase();
  if (!hasDatabaseConfig()) {
    const users = [localSuperAdmin(), ...(await listLocalUsers()).map(publicLocalUser)];
    const data = query ? users.filter((user) => `${user.name} ${user.email || ""}`.toLowerCase().includes(query)) : users;
    return NextResponse.json({ data, storage: "local" });
  }
  await connectToDatabase();
  const filter = query ? { $or: [{ name: { $regex: query, $options: "i" } }, { email: { $regex: query, $options: "i" } }] } : {};
  return NextResponse.json({ data: await User.find(filter).select("name email phone role divisionId ward points badges isActive createdAt lastLoginAt").sort({ createdAt: -1 }).limit(100).lean(), storage: "mongodb" });
}

export async function POST(request: Request) {
  const auth = await requireSession(SYSTEM_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const input = createSchema.parse(await request.json());
    if (!canManageRole(auth.session.role, input.role)) return NextResponse.json({ error: "Only a super administrator can create city or super administrator accounts" }, { status: 403 });
    if (["field_officer", "division_admin"].includes(input.role) && !input.divisionId) return NextResponse.json({ error: "Choose a division for this operational role" }, { status: 400 });
    const email = input.email.toLowerCase();
    const passwordHash = await hashPassword(input.password);
    if (!hasDatabaseConfig()) {
      const user = await createLocalUser({ name: input.name, email, phone: input.phone || undefined, passwordHash, role: input.role, divisionId: input.divisionId, ward: input.ward });
      return NextResponse.json({ data: publicLocalUser(user), storage: "local" }, { status: 201 });
    }
    await connectToDatabase();
    if (await User.exists({ email })) return NextResponse.json({ error: "An account already exists for this email" }, { status: 409 });
    const user = await User.create({ name: input.name, email, phone: input.phone || undefined, passwordHash, role: input.role, divisionId: input.divisionId, ward: input.ward, isActive: true });
    await AuditEvent.create({ actor: auth.session.userId, actorRole: auth.session.role, action: "user.created_by_admin", entityType: "User", entityId: String(user._id), divisionId: input.divisionId, after: { name: input.name, email, role: input.role, divisionId: input.divisionId } });
    return NextResponse.json({ data: { _id: user._id, name: user.name, email: user.email, phone: user.phone, role: user.role, divisionId: user.divisionId, ward: user.ward, isActive: user.isActive }, storage: "mongodb" }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create staff account";
    return NextResponse.json({ error: message }, { status: message.includes("already exists") ? 409 : 400 });
  }
}

export async function PATCH(request: Request) {
  const auth = await requireSession(SYSTEM_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const input = patchSchema.parse(await request.json());
    if (input.userId === "local-super-admin") return NextResponse.json({ error: "The environment administrator cannot be changed here" }, { status: 400 });
    if (!canManageRole(auth.session.role, input.role)) return NextResponse.json({ error: "Only a super administrator can manage city or super administrators" }, { status: 403 });
    if (!hasDatabaseConfig()) {
      const before = (await listLocalUsers()).find((user) => user._id === input.userId);
      if (!before) return NextResponse.json({ error: "User not found" }, { status: 404 });
      if (!canManageRole(auth.session.role, before.role)) return NextResponse.json({ error: "You cannot change this account" }, { status: 403 });
      const user = await updateLocalUser(input.userId, { role: input.role, divisionId: input.divisionId, ...(typeof input.isActive === "boolean" ? { isActive: input.isActive } : {}) });
      return NextResponse.json({ data: user ? publicLocalUser(user) : null, storage: "local" });
    }
    await connectToDatabase();
    const before = await User.findById(input.userId).select("role divisionId isActive").lean();
    if (!before) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (!canManageRole(auth.session.role, before.role)) return NextResponse.json({ error: "You cannot change this account" }, { status: 403 });
    const user = await User.findByIdAndUpdate(input.userId, { role: input.role, divisionId: input.divisionId, ...(typeof input.isActive === "boolean" ? { isActive: input.isActive } : {}) }, { new: true }).select("name email role divisionId isActive");
    await AuditEvent.create({ actor: auth.session.userId, actorRole: auth.session.role, action: "user.access_updated", entityType: "User", entityId: input.userId, before, after: user?.toObject() });
    return NextResponse.json({ data: user });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update user" }, { status: 400 });
  }
}
