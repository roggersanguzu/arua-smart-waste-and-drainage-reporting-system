import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { createSessionToken, hashPassword } from "@/lib/auth";
import { User } from "@/models/User";
import { AuditEvent } from "@/models/AuditEvent";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";
import { hasDatabaseConfig } from "@/lib/env";
import { createLocalUser, findLocalUserByEmail, publicLocalUser } from "@/lib/local-users";

const schema = z.object({ name: z.string().trim().min(2).max(100), email: z.string().email(), phone: z.string().trim().min(9).max(20), password: z.string().min(10).max(128), divisionId: z.enum(["arua-central", "ayivu"]), ward: z.string().trim().min(2).max(80), accountType: z.enum(["citizen", "collector", "recycler"]).default("citizen") });

export async function POST(request: Request) {
  const rate = checkRateLimit(`register:${clientAddress(request)}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Too many accounts were created from this connection. Please try later." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  try {
    const input = schema.parse(await request.json());
    const email = input.email.toLowerCase();
    if (!hasDatabaseConfig()) {
      if (await findLocalUserByEmail(email)) return NextResponse.json({ error: "An account already exists for this email" }, { status: 409 });
      const user = await createLocalUser({ name: input.name, email, phone: input.phone, role: input.accountType, divisionId: input.divisionId, ward: input.ward, passwordHash: await hashPassword(input.password) });
      const token = await createSessionToken({ userId: user._id, role: user.role, divisionId: user.divisionId });
      const response = NextResponse.json({ data: publicLocalUser(user) }, { status: 201 });
      response.cookies.set("arua_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 });
      return response;
    }
    await connectToDatabase();
    if (await User.exists({ email })) return NextResponse.json({ error: "An account already exists for this email" }, { status: 409 });
    const user = await User.create({ ...input, email, role: input.accountType, passwordHash: await hashPassword(input.password) });
    const token = await createSessionToken({ userId: String(user._id), role: user.role, divisionId: user.divisionId });
    await AuditEvent.create({ actor: user._id, actorRole: user.role, action: "user.registered", entityType: "User", entityId: String(user._id), divisionId: user.divisionId });
    const response = NextResponse.json({ data: { id: user._id, name: user.name, role: user.role } }, { status: 201 });
    response.cookies.set("arua_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 });
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create account" }, { status: 400 });
  }
}
