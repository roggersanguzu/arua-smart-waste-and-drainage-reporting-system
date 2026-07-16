import { NextResponse } from "next/server";
import { createUploadSignature } from "@/lib/cloudinary";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rate = checkRateLimit(`upload:${clientAddress(request)}`, 12, 10 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Upload limit reached. Please wait before adding more evidence." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  try {
    const body = (await request.json().catch(() => ({}))) as { reportCode?: string };
    return NextResponse.json({ data: createUploadSignature(body.reportCode) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to sign upload" }, { status: 503 });
  }
}
