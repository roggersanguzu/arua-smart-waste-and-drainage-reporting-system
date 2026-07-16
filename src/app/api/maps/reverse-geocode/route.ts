import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";

const schema = z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) });
export async function GET(request: Request) {
  const rate = checkRateLimit(`geocode:${clientAddress(request)}`, 60, 10 * 60 * 1000); if (!rate.allowed) return NextResponse.json({ error: "Location lookup limit reached" }, { status: 429 });
  const key = process.env.GOOGLE_MAPS_SERVER_API_KEY?.trim();
  if (!key) return NextResponse.json({ error: "Google Maps server key is not configured" }, { status: 503 });
  try { const params = new URL(request.url).searchParams; const { lat, lng } = schema.parse({ lat: params.get("lat"), lng: params.get("lng") }); const response = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${key}`, { cache: "no-store" }); const payload = await response.json() as { status:string; results?:{formatted_address:string;place_id:string}[];error_message?:string }; if (!response.ok || !["OK","ZERO_RESULTS"].includes(payload.status)) return NextResponse.json({ error: payload.error_message || `Google geocoding returned ${payload.status}` }, { status: 502 }); return NextResponse.json({ data: payload.results?.[0] || { formatted_address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`, place_id: null } }); } catch (error) { if (error instanceof z.ZodError) return NextResponse.json({ error: "Invalid map coordinates" }, { status: 400 }); return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to identify this location" }, { status: 502 }); }
}
