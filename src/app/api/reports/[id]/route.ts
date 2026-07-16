import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { Report } from "@/models/Report";
import { MANAGEMENT_ROLES, OPERATIONS_ROLES, requireSession } from "@/lib/session";
import { reportStatusSchema } from "@/schemas/report";
import { transitionReport } from "@/services/report-workflow";
import { hasDatabaseConfig } from "@/lib/env";
import { findLocalReport, updateLocalReport } from "@/lib/local-store";

const updateSchema = z.object({ status: reportStatusSchema, note: z.string().max(500).optional(), teamId: z.string().optional() });

export async function GET(_: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!hasDatabaseConfig()) { const report = await findLocalReport(id); if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 }); return NextResponse.json({ data: report }); }
    await connectToDatabase();
    const report = await Report.findById(id).select("-reporterSnapshot.phone -reporterSnapshot.email").populate("assignedTeam", "name code status").lean();
    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });
    return NextResponse.json({ data: report });
  } catch { return NextResponse.json({ error: "Invalid report identifier" }, { status: 400 }); }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const auth = await requireSession(OPERATIONS_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const { id } = await context.params;
    const input = updateSchema.parse(await request.json());
    if (!hasDatabaseConfig()) { const current = await findLocalReport(id); if (!current) return NextResponse.json({ error: "Report not found" }, { status: 404 }); const order = ["reported", "verified", "assigned", "in_progress", "resolved", "closed"]; const rollback = current.status === "rejected" || (input.status !== "rejected" && order.indexOf(input.status) < order.indexOf(current.status)); if (rollback && !MANAGEMENT_ROLES.includes(auth.session.role)) return NextResponse.json({ error: "Only an administrator can revert a report stage" }, { status: 403 }); const report = await updateLocalReport(id, input.status, input.note, auth.session.userId); return NextResponse.json({ data: report }); }
    await connectToDatabase();
    const report = await transitionReport({ reportId: id, ...input }, auth.session);
    return NextResponse.json({ data: report });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update report" }, { status: 400 }); }
}
