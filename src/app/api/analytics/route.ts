import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { MANAGEMENT_ROLES, requireSession } from "@/lib/session";
import { Report } from "@/models/Report";
import { hasDatabaseConfig } from "@/lib/env";
import { listLocalReports } from "@/lib/local-store";

export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const auth = await requireSession(MANAGEMENT_ROLES); if (!auth.session) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const params = new URL(request.url).searchParams; const days = Math.min(365, Math.max(7, Number(params.get("days")) || 30)); const from = new Date(Date.now() - days * 86400000); const scope = auth.session.role === "division_admin" && auth.session.divisionId ? { divisionId: auth.session.divisionId } : {};
    if(!hasDatabaseConfig()){
      const all=await listLocalReports();const reports=all.filter(item=>new Date(item.createdAt)>=from&&(!auth.session?.divisionId||auth.session.role!=="division_admin"||item.divisionId===auth.session.divisionId));
      const group=<T extends string>(values:T[])=>Object.entries(values.reduce<Record<string,number>>((acc,value)=>(acc[value]=(acc[value]||0)+1,acc),{})).map(([_id,count])=>({_id,count})).sort((a,b)=>b.count-a.count);
      const byType=group(reports.map(item=>item.type));const dates=Array.from({length:days},(_,index)=>new Date(Date.now()-(days-1-index)*86400000).toISOString().slice(0,10));const trend=dates.map(date=>({_id:date,received:reports.filter(item=>item.createdAt.slice(0,10)===date).length,resolved:reports.filter(item=>item.createdAt.slice(0,10)===date&&["resolved","closed"].includes(item.status)).length}));const wardMap=new Map<string,{_id:{divisionId:string;ward:string};total:number;open:number}>();reports.forEach(item=>{const key=`${item.divisionId}:${item.ward}`;const current=wardMap.get(key)||{_id:{divisionId:item.divisionId,ward:item.ward},total:0,open:0};current.total++;if(!["resolved","closed","rejected"].includes(item.status))current.open++;wardMap.set(key,current);});return NextResponse.json({data:{days,trend,byType,byWard:[...wardMap.values()].sort((a,b)=>b.total-a.total),resolution:{averageHours:0,count:reports.filter(item=>["resolved","closed"].includes(item.status)).length}},storage:"local"});
    }
    await connectToDatabase();
    const [trend, byType, byWard, resolution] = await Promise.all([
      Report.aggregate([{ $match: { ...scope, createdAt: { $gte: from } } }, { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, received: { $sum: 1 }, resolved: { $sum: { $cond: [{ $in: ["$status", ["resolved", "closed"]] }, 1, 0] } } } }, { $sort: { _id: 1 } }]),
      Report.aggregate([{ $match: { ...scope, createdAt: { $gte: from } } }, { $group: { _id: "$type", count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
      Report.aggregate([{ $match: { ...scope, createdAt: { $gte: from } } }, { $group: { _id: { divisionId: "$divisionId", ward: "$ward" }, total: { $sum: 1 }, open: { $sum: { $cond: [{ $in: ["$status", ["resolved", "closed", "rejected"]] }, 0, 1] } } } }, { $sort: { total: -1 } }, { $limit: 20 }]),
      Report.aggregate([{ $match: { ...scope, resolvedAt: { $gte: from }, createdAt: { $exists: true } } }, { $project: { hours: { $divide: [{ $subtract: ["$resolvedAt", "$createdAt"] }, 3600000] } } }, { $group: { _id: null, averageHours: { $avg: "$hours" }, count: { $sum: 1 } } }]),
    ]);
    return NextResponse.json({ data: { days, trend, byType, byWard, resolution: resolution[0] || { averageHours: 0, count: 0 } } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to load analytics" }, { status: 503 }); }
}
