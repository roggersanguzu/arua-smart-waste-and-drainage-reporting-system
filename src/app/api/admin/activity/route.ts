import { NextResponse } from "next/server";
import { hasDatabaseConfig } from "@/lib/env";
import { listLocalPickups } from "@/lib/local-marketplace";
import { listLocalTeams, listLocalVehicles } from "@/lib/local-operations";
import { listLocalReports } from "@/lib/local-store";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession, MANAGEMENT_ROLES } from "@/lib/session";
import { AuditEvent } from "@/models/AuditEvent";

type ActivityItem = {
  _id: string; action: string; entityType: string; entityId?: string;
  divisionId?: string; createdAt: string; description: string;
};

export async function GET() {
  const auth = await requireSession(MANAGEMENT_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    if (!hasDatabaseConfig()) {
      const [reports, teams, vehicles, pickups] = await Promise.all([
        listLocalReports(), listLocalTeams(), listLocalVehicles(), listLocalPickups(),
      ]);
      const items: ActivityItem[] = [
        ...reports.flatMap((report) => report.statusHistory.map((entry, index) => ({
          _id: `${report._id}-${entry.status}-${index}`, action: `report.${entry.status}`,
          entityType: "Report", entityId: report.trackingCode, divisionId: report.divisionId,
          createdAt: entry.at, description: `${report.trackingCode} moved to ${entry.status.replaceAll("_", " ")}`,
        }))),
        ...teams.map((team) => ({ _id: `${team._id}-updated`, action: "team.updated", entityType: "ResponseTeam", entityId: team.code, divisionId: team.divisionId, createdAt: team.updatedAt, description: `${team.name} is ${team.status}` })),
        ...vehicles.map((vehicle) => ({ _id: `${vehicle._id}-telemetry`, action: "fleet.telemetry", entityType: "Vehicle", entityId: vehicle.registration, divisionId: vehicle.divisionId, createdAt: vehicle.updatedAt, description: `${vehicle.registration} is ${vehicle.status.replaceAll("_", " ")}` })),
        ...pickups.map((pickup) => ({ _id: `${pickup._id}-pickup`, action: "pickup.updated", entityType: "PickupRequest", entityId: pickup.collectionCode, divisionId: pickup.divisionId, createdAt: pickup.updatedAt, description: `${pickup.collectionCode} is ${pickup.status}` })),
      ].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 100);
      return NextResponse.json({ data: items, storage: "local" });
    }
    await connectToDatabase();
    const events = await AuditEvent.find().sort({ createdAt: -1 }).limit(100).lean();
    const items = events.map((event) => ({
      ...event, _id: String(event._id), createdAt: String((event as unknown as { createdAt: Date }).createdAt),
      description: event.action.replaceAll(".", " ").replaceAll("_", " "),
    }));
    return NextResponse.json({ data: items, storage: "mongodb" });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load audit activity" }, { status: 503 });
  }
}
