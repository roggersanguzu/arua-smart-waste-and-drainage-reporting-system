import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";

const schema = z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) });
export async function GET(request: Request) {
  const rate = checkRateLimit(`geocode:${clientAddress(request)}`, 60, 10 * 60 * 1000); if (!rate.allowed) return NextResponse.json({ error: "Location lookup limit reached" }, { status: 429 });
  try { const params = new URL(request.url).searchParams; const { lat, lng } = schema.parse({ lat: params.get("lat"), lng: params.get("lng") }); const key = process.env.GOOGLE_MAPS_SERVER_API_KEY?.trim(); if (!key) throw new Error("Google Maps server key is not configured"); const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${key}`, { cache: "no-store" }); const payload = await response.json() as { status:string; results?:{formatted_address:string;place_id:string}[];error_message?:string }; if (!response.ok || !["OK","ZERO_RESULTS"].includes(payload.status)) throw new Error(payload.error_message || `Google geocoding returned ${payload.status}`); return NextResponse.json({ data: payload.results?.[0] || { formatted_address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`, place_id: null } }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to identify this location" }, { status: 400 }); }
}
