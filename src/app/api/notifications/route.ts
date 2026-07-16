import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { requireSession } from "@/lib/session";
import { Notification } from "@/models/Notification";
import { hasDatabaseConfig } from "@/lib/env";
import { listLocalReports } from "@/lib/local-store";
import { getLocalNotificationsReadAt, listLocalVehicles, markLocalNotificationsRead } from "@/lib/local-operations";

export async function GET() {
  const auth=await requireSession(); if(!auth.session)return NextResponse.json({error:auth.error},{status:auth.status});
  if(!hasDatabaseConfig()){
    const [allReports,vehicles,readAt]=await Promise.all([listLocalReports(),listLocalVehicles(),getLocalNotificationsReadAt()]);
    const operations=["field_officer","division_admin","city_admin","super_admin"].includes(auth.session.role);const reports=operations?allReports:allReports.filter(item=>item.reporter===auth.session!.userId);
    const items=[
      ...reports.filter(item=>!["resolved","closed","rejected"].includes(item.status)).slice(0,20).map(item=>({_id:`report-${item._id}`,title:item.priority.band==="emergency"?"Emergency report requires attention":`Report ${item.trackingCode} updated`,message:`${item.type.replaceAll("_"," ")} in ${item.ward} is ${item.status.replaceAll("_"," ")}.`,link:"/operations?view=reports",type:"report",createdAt:item.updatedAt,readAt:readAt&&new Date(item.updatedAt)<=new Date(readAt)?readAt:undefined})),
      ...(operations?vehicles.filter(item=>item.status==="maintenance"||item.fuelPercent<35).map(item=>({_id:`vehicle-${item._id}`,title:item.status==="maintenance"?"Fleet maintenance alert":"Low fuel warning",message:`${item.registration}, ${item.label}, requires operational review.`,link:"/operations?view=fleet",type:"system",createdAt:item.updatedAt,readAt:readAt&&new Date(item.updatedAt)<=new Date(readAt)?readAt:undefined})):[]),
    ].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
    return NextResponse.json({data:{items,unread:items.filter(item=>!item.readAt).length},storage:"local"});
  }
  await connectToDatabase();const [items,unread]=await Promise.all([Notification.find({user:auth.session.userId}).sort({createdAt:-1}).limit(50).lean(),Notification.countDocuments({user:auth.session.userId,readAt:{$exists:false}})]);return NextResponse.json({data:{items,unread},storage:"mongodb"});
}
export async function PATCH(){const auth=await requireSession();if(!auth.session)return NextResponse.json({error:auth.error},{status:auth.status});if(!hasDatabaseConfig()){return NextResponse.json({data:{markedRead:true,readAt:await markLocalNotificationsRead()},storage:"local"});}await connectToDatabase();await Notification.updateMany({user:auth.session.userId,readAt:{$exists:false}},{$set:{readAt:new Date()}});return NextResponse.json({data:{markedRead:true},storage:"mongodb"});}
