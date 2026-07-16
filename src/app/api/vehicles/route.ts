import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { MANAGEMENT_ROLES, OPERATIONS_ROLES, requireSession } from "@/lib/session";
import { Vehicle } from "@/models/Vehicle";
import { hasDatabaseConfig } from "@/lib/env";
import { createLocalVehicle, listLocalVehicles } from "@/lib/local-operations";

const schema = z.object({ registration: z.string().min(3), label: z.string().min(2), type: z.enum(["garbage_truck", "tipper", "drainage_jetter", "motorcycle", "pickup"]), divisionId: z.enum(["arua-central", "ayivu"]), fuelPercent: z.number().min(0).max(100).default(100), odometerKm: z.number().min(0).default(0) });
export async function GET() { const auth = await requireSession(OPERATIONS_ROLES); if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status }); if(!hasDatabaseConfig()){const items=await listLocalVehicles();const data=["field_officer","division_admin"].includes(auth.session.role)&&auth.session.divisionId?items.filter(item=>item.divisionId===auth.session!.divisionId):items;return NextResponse.json({data,storage:"local"});} await connectToDatabase(); const filter = ["field_officer", "division_admin"].includes(auth.session.role) && auth.session.divisionId ? { divisionId: auth.session.divisionId } : {}; return NextResponse.json({ data: await Vehicle.find(filter).populate("assignedTeam", "name code").sort({ status: 1, label: 1 }).lean() }); }
export async function POST(request: Request) { const auth = await requireSession(MANAGEMENT_ROLES); if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status }); try { const input = schema.parse(await request.json()); if(!hasDatabaseConfig())return NextResponse.json({data:await createLocalVehicle(input),storage:"local"},{status:201}); await connectToDatabase(); return NextResponse.json({ data: await Vehicle.create(input) }, { status: 201 }); } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to add vehicle" }, { status: 400 }); } }
