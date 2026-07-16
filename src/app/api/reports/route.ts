import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Report, type IReport } from "@/models/Report";
import { createReportSchema } from "@/schemas/report";
import { calculatePriority, makeTrackingCode } from "@/services/priority";
import { getSession, isMongoObjectId } from "@/lib/session";
import { checkRateLimit, clientAddress } from "@/lib/rate-limit";
import type { QueryFilter } from "mongoose";
import { hasDatabaseConfig } from "@/lib/env";
import { createLocalReport, findLocalReport, listLocalReports } from "@/lib/local-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function databaseRequiredResponse() {
  return NextResponse.json(
    { error: "Report storage is not configured. Set a valid MONGODB_URI in the hosting environment and redeploy." },
    { status: 503 },
  );
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const trackingCode = searchParams.get("trackingCode");
    if (!hasDatabaseConfig()) {
      if (process.env.NODE_ENV === "production") return databaseRequiredResponse();
      if (trackingCode) { const report = await findLocalReport(trackingCode); if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 }); const { reporterPhone: _phone, reporterEmail: _email, reporter: _reporter, ...publicReport } = report; void _phone; void _email; void _reporter; return NextResponse.json({ data: publicReport }); }
      const session=await getSession();const mine=searchParams.get("mine")==="true";const reports = await listLocalReports(); const scoped=mine&&session?reports.filter(item=>item.reporter===session.userId):reports;return NextResponse.json({ data: scoped.map(({ reporterPhone: _phone, reporterEmail: _email, reporter: _reporter, ...item }) => { void _phone; void _email; void _reporter; return item; }) });
    }
    await connectToDatabase();
    if (trackingCode) {
      const report = await Report.findOne({ trackingCode: trackingCode.toUpperCase() }).select("-reporterSnapshot.phone -reporterSnapshot.email").lean();
      if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
      return NextResponse.json({ data: report });
    }

    const session = await getSession();
    const divisionId = searchParams.get("divisionId");
    const status = searchParams.get("status");
    const filter: QueryFilter<IReport> = {};
    const operations = session && ["field_officer", "division_admin", "city_admin", "super_admin"].includes(session.role);
    if (session && !operations) filter.reporter = session.userId;
    if (!session) filter.status = { $in: ["verified", "assigned", "in_progress", "resolved", "closed"] };
    if (divisionId) filter.divisionId = divisionId;
    if (operations && ["field_officer", "division_admin"].includes(session.role) && session.divisionId) filter.divisionId = session.divisionId;
    const publicStatuses: IReport["status"][] = ["verified", "assigned", "in_progress", "resolved", "closed"];
    if (status && (session || publicStatuses.includes(status as IReport["status"]))) filter.status = status as IReport["status"];
    const reports = await Report.find(filter).select("trackingCode type severity status divisionId ward location priority createdAt").sort({ "priority.score": -1, createdAt: -1 }).limit(100).lean();
    return NextResponse.json({ data: reports });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load reports" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const rate = checkRateLimit(`report:${clientAddress(request)}`, 12, 10 * 60 * 1000);
  if (!rate.allowed) return NextResponse.json({ error: "Report limit reached. Please wait a few minutes before submitting again." }, { status: 429, headers: { "Retry-After": String(rate.retryAfter) } });
  try {
    const input = createReportSchema.parse(await request.json());
    const session = await getSession();
    const priority = calculatePriority(input);
    const slaHours = priority.band === "emergency" ? 4 : priority.band === "high" ? 12 : priority.band === "standard" ? 48 : 72;
    if (!hasDatabaseConfig()) {
      if (process.env.NODE_ENV === "production") return databaseRequiredResponse();
      const local = await createLocalReport(input,session?.userId);
      return NextResponse.json({ data: { trackingCode: local.trackingCode, status: local.status, priority: local.priority, slaDueAt: local.slaDueAt, storage: "local" } }, { status: 201 });
    }
    await connectToDatabase();
    const trackingCode = makeTrackingCode();
    const report = await Report.create({
      trackingCode,
      reporter: session && isMongoObjectId(session.userId) ? session.userId : undefined,
      reporterSnapshot: { name: input.reporterName, phone: input.reporterPhone, email: input.reporterEmail || undefined },
      type: input.type,
      severity: input.severity,
      description: input.description,
      divisionId: input.divisionId,
      ward: input.ward,
      address: input.address,
      location: { type: "Point", coordinates: [input.longitude, input.latitude] },
      nearbyLandmark: input.nearbyLandmark,
      media: input.media,
      priority,
      statusHistory: [{ status: "reported", at: new Date(), note: "Report received from citizen portal" }],
      consentToContact: input.consentToContact,
      slaDueAt: new Date(Date.now() + slaHours * 60 * 60 * 1000),
    });
    return NextResponse.json({ data: { trackingCode: report.trackingCode, status: report.status, priority: report.priority, slaDueAt: report.slaDueAt } }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "issues" in error) return NextResponse.json({ error: "Please check the report details", details: error }, { status: 400 });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create report" }, { status: 503 });
  }
}
