import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

loadEnvConfig(process.cwd(), true);

async function main() {
  const required = ["MONGODB_URI", "SUPER_ADMIN_EMAIL", "SUPER_ADMIN_PASSWORD"] as const;
  const missing = required.filter((key) => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing environment values: ${missing.join(", ")}`);
  if (process.env.SUPER_ADMIN_PASSWORD!.length < 8) throw new Error("SUPER_ADMIN_PASSWORD must be at least 8 characters");

  await mongoose.connect(process.env.MONGODB_URI!, { dbName: process.env.MONGODB_DB_NAME || "arua_smart_waste" });
  const collection = mongoose.connection.collection("users");
  const email = process.env.SUPER_ADMIN_EMAIL!.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD!, 12);
  const now = new Date();
  const result = await collection.updateOne(
    { email },
    {
      $set: {
        name: process.env.SUPER_ADMIN_NAME || "Arua City System Administrator",
        phone: process.env.SUPER_ADMIN_PHONE || undefined,
        email,
        passwordHash,
        role: "super_admin",
        isActive: true,
        updatedAt: now,
      },
      $setOnInsert: { points: 0, badges: [], createdAt: now },
    },
    { upsert: true },
  );
  console.log(result.upsertedCount ? `Created super administrator: ${email}` : `Updated super administrator: ${email}`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  await mongoose.disconnect().catch(() => undefined);
  process.exit(1);
});
