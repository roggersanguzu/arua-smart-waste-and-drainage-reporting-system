import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { MANAGEMENT_ROLES, OPERATIONS_ROLES, requireSession } from "@/lib/session";
import { Team } from "@/models/Team";
import { AuditEvent } from "@/models/AuditEvent";
import { hasDatabaseConfig } from "@/lib/env";
import { createLocalTeam, listLocalTeams } from "@/lib/local-operations";

const schema = z.object({ name: z.string().min(2), code: z.string().min(3), divisionId: z.enum(["arua-central", "ayivu"]), specialisation: z.enum(["drainage", "waste", "hazardous", "inspection", "recycling"]), shift: z.object({ startsAt: z.string(), endsAt: z.string() }).optional() });
export async function GET() {
  const auth = await requireSession(OPERATIONS_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!hasDatabaseConfig()) return NextResponse.json({ data: await listLocalTeams(), storage: "local" });
  await connectToDatabase();
  const filter = ["field_officer", "division_admin"].includes(auth.session.role) && auth.session.divisionId ? { divisionId: auth.session.divisionId } : {};
  return NextResponse.json({ data: await Team.find(filter).populate("lead", "name phone").sort({ status: 1, name: 1 }).lean() });
}
export async function POST(request: Request) {
  const auth = await requireSession(MANAGEMENT_ROLES);
  if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try { const input = schema.parse(await request.json()); if (!hasDatabaseConfig()) return NextResponse.json({ data: await createLocalTeam({ ...input, shift: input.shift || { startsAt: "07:30", endsAt: "17:30" } }), storage: "local" }, { status: 201 }); await connectToDatabase(); const team = await Team.create(input); await AuditEvent.create({ actor: auth.session.userId, actorRole: auth.session.role, action: "team.created", entityType: "Team", entityId: String(team._id), divisionId: team.divisionId }); return NextResponse.json({ data: team }, { status: 201 }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create team" }, { status: 400 }); }
}
