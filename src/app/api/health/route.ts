import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { hasCloudinaryConfig, hasDatabaseConfig } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const database = hasDatabaseConfig();
  const cloudinary = hasCloudinaryConfig();
  return NextResponse.json({
    status: database && cloudinary ? "ready" : !database && Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()) ? "operational_local" : "configuration_required",
    service: "Arua Smart Waste and Drainage Reporting System",
    timestamp: new Date().toISOString(),
    checks: {
      mongodb: { configured: database, connected: mongoose.connection.readyState === 1 },
      localStorage: { active: !database, persistentForThisServer: true },
      cloudinary: { configured: cloudinary },
      googleMaps: { configured: Boolean(process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim()) },
    },
  });
}
