import { NextResponse } from "next/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { OPERATIONS_ROLES, requireSession } from "@/lib/session";
import { Team } from "@/models/Team";
import { hasDatabaseConfig } from "@/lib/env";
import { updateLocalTeam } from "@/lib/local-operations";

const schema=z.object({status:z.enum(["available","assigned","offline"]).optional(),longitude:z.number().optional(),latitude:z.number().optional(),lead:z.string().optional()});
export async function PATCH(request:Request,context:{params:Promise<{id:string}>}){const auth=await requireSession(OPERATIONS_ROLES);if(!auth.session)return NextResponse.json({error:auth.error},{status:auth.status});try{const input=schema.parse(await request.json());const {id}=await context.params;if(!hasDatabaseConfig()){const team=await updateLocalTeam(id,{status:input.status});return team?NextResponse.json({data:team,storage:"local"}):NextResponse.json({error:"Team not found"},{status:404});}await connectToDatabase();const update:Record<string,unknown>={...input};delete update.longitude;delete update.latitude;if(input.longitude!==undefined&&input.latitude!==undefined)update.currentLocation={type:"Point",coordinates:[input.longitude,input.latitude]};const scope=["field_officer","division_admin"].includes(auth.session.role)&&auth.session.divisionId?{divisionId:auth.session.divisionId}:{};const team=await Team.findOneAndUpdate({_id:id,...scope},update,{new:true});if(!team)return NextResponse.json({error:"Team not found in your operational scope"},{status:404});return NextResponse.json({data:team});}catch(error){return NextResponse.json({error:error instanceof Error?error.message:"Unable to update team"},{status:400});}}
