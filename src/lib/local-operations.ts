import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type LocalTeam = {
  _id: string; name: string; code: string; divisionId: "arua-central" | "ayivu";
  specialisation: "drainage" | "waste" | "hazardous" | "inspection" | "recycling";
  status: "available" | "assigned" | "offline"; shift: { startsAt: string; endsAt: string };
  completedThisMonth: number; averageRating: number; createdAt: string; updatedAt: string;
};
export type LocalVehicle = {
  _id: string; registration: string; label: string; type: "garbage_truck" | "tipper" | "drainage_jetter" | "motorcycle" | "pickup";
  divisionId: "arua-central" | "ayivu"; status: "available" | "on_route" | "maintenance" | "offline";
  fuelPercent: number; odometerKm: number; nextServiceAtKm?: number; assignedTeam?: string; lastTelemetryAt: string; createdAt: string; updatedAt: string;
};

const runtimeDir=path.join(process.cwd(),"data","runtime");
const teamsFile=path.join(runtimeDir,"teams.json"); const vehiclesFile=path.join(runtimeDir,"vehicles.json");
const notificationStateFile=path.join(runtimeDir,"notification-state.json");
let queue=Promise.resolve();
const now=()=>new Date().toISOString();

const defaultTeams: LocalTeam[] = [
  { _id:"local-central-clean",name:"Clean Team 04",code:"CT-04",divisionId:"arua-central",specialisation:"waste",status:"available",shift:{startsAt:"07:30",endsAt:"17:30"},completedThisMonth:28,averageRating:4.7,createdAt:now(),updatedAt:now() },
  { _id:"local-central-drain",name:"Drainage Unit 02",code:"DU-02",divisionId:"arua-central",specialisation:"drainage",status:"available",shift:{startsAt:"07:00",endsAt:"18:00"},completedThisMonth:21,averageRating:4.8,createdAt:now(),updatedAt:now() },
  { _id:"local-ayivu-clean",name:"Ayivu Clean Team 06",code:"CT-06",divisionId:"ayivu",specialisation:"waste",status:"available",shift:{startsAt:"07:30",endsAt:"17:30"},completedThisMonth:24,averageRating:4.6,createdAt:now(),updatedAt:now() },
  { _id:"local-hazmat",name:"Hazmat Response 01",code:"HZ-01",divisionId:"arua-central",specialisation:"hazardous",status:"available",shift:{startsAt:"00:00",endsAt:"23:59"},completedThisMonth:8,averageRating:4.9,createdAt:now(),updatedAt:now() },
];
const defaultVehicles: LocalVehicle[] = [
  { _id:"local-aru-017",registration:"ARU 017",label:"Central Refuse Truck 17",type:"garbage_truck",divisionId:"arua-central",status:"on_route",fuelPercent:74,odometerKm:42810,assignedTeam:"local-central-clean",lastTelemetryAt:now(),createdAt:now(),updatedAt:now() },
  { _id:"local-ug-0432w",registration:"UG 0432W",label:"Drainage Jetter 01",type:"drainage_jetter",divisionId:"arua-central",status:"on_route",fuelPercent:61,odometerKm:18420,assignedTeam:"local-central-drain",lastTelemetryAt:now(),createdAt:now(),updatedAt:now() },
  { _id:"local-aru-022",registration:"ARU 022",label:"Ayivu Tipper 22",type:"tipper",divisionId:"ayivu",status:"available",fuelPercent:89,odometerKm:31600,lastTelemetryAt:now(),createdAt:now(),updatedAt:now() },
  { _id:"local-ug-9184m",registration:"UG 9184M",label:"Inspection Motorcycle",type:"motorcycle",divisionId:"ayivu",status:"available",fuelPercent:46,odometerKm:9200,lastTelemetryAt:now(),createdAt:now(),updatedAt:now() },
  { _id:"local-aru-011",registration:"ARU 011",label:"Central Refuse Truck 11",type:"garbage_truck",divisionId:"arua-central",status:"maintenance",fuelPercent:32,odometerKm:66980,nextServiceAtKm:67000,lastTelemetryAt:now(),createdAt:now(),updatedAt:now() },
];

async function read<T>(file:string,defaults:T[]){try{return JSON.parse(await readFile(file,"utf8")) as T[];}catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return structuredClone(defaults);throw error;}}
async function write<T>(file:string,values:T[]){await mkdir(runtimeDir,{recursive:true});await writeFile(file,JSON.stringify(values,null,2),"utf8");}
export async function listLocalTeams(){await queue;return read(teamsFile,defaultTeams);}
export async function listLocalVehicles(){await queue;const items=await read(vehiclesFile,defaultVehicles);return items.map(item=>({...item,fuelPercent:Number.isFinite(item.fuelPercent)?item.fuelPercent:100,odometerKm:Number.isFinite(item.odometerKm)?item.odometerKm:0}));}
export async function createLocalTeam(input:Pick<LocalTeam,"name"|"code"|"divisionId"|"specialisation"|"shift">){let created!:LocalTeam;queue=queue.catch(()=>undefined).then(async()=>{const items=await read(teamsFile,defaultTeams);if(items.some(item=>item.code.toLowerCase()===input.code.toLowerCase()))throw new Error("A team with this code already exists");const stamp=now();created={...input,_id:`local-team-${crypto.randomUUID()}`,code:input.code.toUpperCase(),status:"available",completedThisMonth:0,averageRating:0,createdAt:stamp,updatedAt:stamp};items.unshift(created);await write(teamsFile,items);});await queue;return created;}
export async function updateLocalTeam(id:string,input:Partial<Pick<LocalTeam,"status">>){let updated:LocalTeam|null=null;queue=queue.catch(()=>undefined).then(async()=>{const items=await read(teamsFile,defaultTeams);const index=items.findIndex(item=>item._id===id);if(index<0)return;items[index]={...items[index],...input,updatedAt:now()};updated=items[index];await write(teamsFile,items);});await queue;return updated;}
export async function createLocalVehicle(input:Pick<LocalVehicle,"registration"|"label"|"type"|"divisionId"|"fuelPercent"|"odometerKm">){let created!:LocalVehicle;queue=queue.catch(()=>undefined).then(async()=>{const items=await read(vehiclesFile,defaultVehicles);if(items.some(item=>item.registration.toLowerCase()===input.registration.toLowerCase()))throw new Error("A vehicle with this registration already exists");const stamp=now();created={...input,_id:`local-vehicle-${crypto.randomUUID()}`,registration:input.registration.toUpperCase(),status:"available",lastTelemetryAt:stamp,createdAt:stamp,updatedAt:stamp};items.unshift(created);await write(vehiclesFile,items);});await queue;return created;}
export async function updateLocalVehicle(id:string,input:Partial<Pick<LocalVehicle,"status"|"fuelPercent"|"odometerKm"|"assignedTeam">>){let updated:LocalVehicle|null=null;queue=queue.catch(()=>undefined).then(async()=>{const items=await read(vehiclesFile,defaultVehicles);const index=items.findIndex(item=>item._id===id);if(index<0)return;const defined=Object.fromEntries(Object.entries(input).filter(([,value])=>value!==undefined)) as Partial<LocalVehicle>;const merged={...items[index],...defined};items[index]={...merged,fuelPercent:Number.isFinite(merged.fuelPercent)?merged.fuelPercent:100,odometerKm:Number.isFinite(merged.odometerKm)?merged.odometerKm:0,lastTelemetryAt:now(),updatedAt:now()};updated=items[index];await write(vehiclesFile,items);});await queue;return updated;}
export async function getLocalNotificationsReadAt(){await queue;try{const value=JSON.parse(await readFile(notificationStateFile,"utf8")) as {readAt?:string};return value.readAt;}catch(error){if((error as NodeJS.ErrnoException).code==="ENOENT")return undefined;throw error;}}
export async function markLocalNotificationsRead(){const readAt=now();queue=queue.catch(()=>undefined).then(async()=>{await mkdir(runtimeDir,{recursive:true});await writeFile(notificationStateFile,JSON.stringify({readAt},null,2),"utf8");});await queue;return readAt;}
