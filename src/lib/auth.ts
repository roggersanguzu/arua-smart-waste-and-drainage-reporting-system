import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

function jwtKey() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret.length < 32) throw new Error("JWT_SECRET must contain at least 32 characters");
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: { userId: string; role: string; divisionId?: string }) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(process.env.JWT_EXPIRES_IN || "7d")
    .setIssuer("arua-smart-city")
    .setAudience("arua-city-platform")
    .sign(jwtKey());
}

export async function verifySessionToken(token: string) {
  const result = await jwtVerify(token, jwtKey(), {
    issuer: "arua-smart-city",
    audience: "arua-city-platform",
  });
  return result.payload;
}
