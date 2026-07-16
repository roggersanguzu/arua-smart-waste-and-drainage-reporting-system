import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession, OPERATIONS_ROLES } from "@/lib/session";
import { Report } from "@/models/Report";
import { Team } from "@/models/Team";
import { Vehicle } from "@/models/Vehicle";
import { hasDatabaseConfig } from "@/lib/env";
import { listLocalReports } from "@/lib/local-store";
import { listLocalTeams, listLocalVehicles } from "@/lib/local-operations";

export const dynamic = "force-dynamic";
export async function GET() {
  const auth = await requireSession(OPERATIONS_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    if (!hasDatabaseConfig()) {
      const [reports,teams,vehicles] = await Promise.all([listLocalReports(),listLocalTeams(),listLocalVehicles()]); const count = (field: "status" | "priority", value: string) => reports.filter((item) => field === "status" ? item.status === value : item.priority.band === value).length;
      return NextResponse.json({ data: { statusCounts: ["reported","verified","assigned","in_progress","resolved","closed","rejected"].map((value) => ({ _id: value, count: count("status", value) })), priorityCounts: ["emergency","high","standard","low"].map((value) => ({ _id: value, count: count("priority", value) })), overdue: reports.filter((item) => new Date(item.slaDueAt) < new Date() && !["resolved","closed","rejected"].includes(item.status)).length, activeTeams: teams.filter(item=>item.status!=="offline").length, fleet: ["on_route","available","maintenance","offline"].map(value=>({_id:value,count:vehicles.filter(item=>item.status===value).length})), latest: reports.slice(0,100), divisionCounts:["arua-central","ayivu"].map(value=>({_id:value,count:reports.filter(item=>item.divisionId===value).length})), storage: "local" } });
    }
    await connectToDatabase();
    const scope = ["field_officer", "division_admin"].includes(auth.session.role) && auth.session.divisionId ? { divisionId: auth.session.divisionId } : {};
    const [statusCounts, priorityCounts, overdue, activeTeams, fleet, latest, divisionCounts] = await Promise.all([
      Report.aggregate([{ $match: scope }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Report.aggregate([{ $match: scope }, { $group: { _id: "$priority.band", count: { $sum: 1 } } }]),
      Report.countDocuments({ ...scope, slaDueAt: { $lt: new Date() }, status: { $nin: ["resolved", "closed", "rejected"] } }),
      Team.countDocuments({ ...scope, status: { $ne: "offline" } }),
      Vehicle.aggregate([{ $match: scope }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
      Report.find(scope).select("trackingCode type severity status divisionId ward address description media priority slaDueAt createdAt updatedAt statusHistory").populate("assignedTeam", "name code").sort({ "priority.score": -1, createdAt: -1 }).limit(30).lean(),
      Report.aggregate([{ $match: scope }, { $group: { _id: "$divisionId", count: { $sum: 1 } } }]),
    ]);
    return NextResponse.json({ data: { statusCounts, priorityCounts, overdue, activeTeams, fleet, latest, divisionCounts, storage: "mongodb" } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load operations" }, { status: 503 }); }
}
