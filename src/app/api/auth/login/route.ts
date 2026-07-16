import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { createSessionToken, verifyPassword } from "@/lib/auth";
import { User } from "@/models/User";
import { z } from "zod";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";
import { hasDatabaseConfig } from "@/lib/env";
import { findLocalUserByEmail, publicLocalUser, updateLocalUser } from "@/lib/local-users";

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(8) });

export async function POST(request: Request) {
  const rate = checkRateLimit(`login:${clientAddress(request)}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Too many sign-in attempts. Please wait before trying again." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  try {
    const { email, password } = loginSchema.parse(await request.json());
    if (!hasDatabaseConfig()) {
      const validEmail = email.toLowerCase() === process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
      const validPassword = password === process.env.SUPER_ADMIN_PASSWORD;
      if (validEmail && validPassword) {
        const token = await createSessionToken({ userId: "local-super-admin", role: "super_admin" });
        const response = NextResponse.json({ data: { id: "local-super-admin", name: process.env.SUPER_ADMIN_NAME || "Arua City System Administrator", email: process.env.SUPER_ADMIN_EMAIL, role: "super_admin", storage: "local" } });
        response.cookies.set("arua_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 }); return response;
      }
      const localUser = await findLocalUserByEmail(email);
      if (!localUser || !localUser.isActive || !(await verifyPassword(password, localUser.passwordHash))) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      await updateLocalUser(localUser._id, { lastLoginAt: new Date().toISOString() });
      const token = await createSessionToken({ userId: localUser._id, role: localUser.role, divisionId: localUser.divisionId });
      const response = NextResponse.json({ data: publicLocalUser(localUser) });
      response.cookies.set("arua_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 604800 }); return response;
    }
    await connectToDatabase();
    const user = await User.findOne({ email: email.toLowerCase(), isActive: true }).select("+passwordHash");
    if (!user || !(await verifyPassword(password, user.passwordHash))) return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    user.lastLoginAt = new Date();
    await user.save();
    const token = await createSessionToken({ userId: String(user._id), role: user.role, divisionId: user.divisionId });
    const response = NextResponse.json({ data: { id: user._id, name: user.name, email: user.email, role: user.role } });
    response.cookies.set("arua_session", token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7 });
    return response;
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to sign in" }, { status: 400 });
  }
}
