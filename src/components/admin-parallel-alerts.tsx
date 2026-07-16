"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";

type AlertItem={_id:string;title:string;message:string;link?:string;readAt?:string};

export function AdminParallelAlerts(){
  const [alert,setAlert]=useState<AlertItem|null>(null);const [visible,setVisible]=useState(true);
  async function load(){try{const response=await fetch("/api/notifications",{cache:"no-store"});const payload=await response.json();if(response.ok)setAlert((payload.data.items||[]).find((item:AlertItem)=>!item.readAt)||null);}catch{}}
  useEffect(()=>{const timer=window.setTimeout(()=>void load(),0);const interval=window.setInterval(()=>void load(),30000);return()=>{window.clearTimeout(timer);window.clearInterval(interval);};},[]);
  if(!alert||!visible)return null;
  return <aside aria-label="Parallel live alert" className="fixed bottom-4 left-3 z-[65] w-[min(340px,calc(100vw-24px))] rounded-2xl border border-[#f0d0c4] bg-[#fff8f3] p-3.5 text-[#563d33] shadow-[0_14px_45px_rgba(43,70,58,.22)] lg:left-[264px]"><div className="flex gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#ffebe3] text-[#c55d38]"><AlertTriangle size={14}/></span><span className="min-w-0 flex-1"><small className="text-[7px] font-bold uppercase tracking-[.16em] text-[#b8755d]">Independent live alert channel</small><b className="mt-1 block truncate text-[9px]">{alert.title}</b><p className="mt-1 line-clamp-2 text-[8px] leading-4 text-[#7c655b]">{alert.message}</p><Link href={alert.link||"/operations?view=queries"} className="mt-2 flex items-center gap-1 text-[8px] font-bold text-[#a74f31]">Open operational module <ArrowRight size={11}/></Link></span><button onClick={()=>setVisible(false)} aria-label="Dismiss live alert" className="grid h-7 w-7 place-items-center rounded-lg bg-white"><X size={12}/></button></div></aside>;
}
