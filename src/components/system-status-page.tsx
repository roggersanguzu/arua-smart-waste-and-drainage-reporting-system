"use client";

import Link from "next/link";
import { Activity, ArrowLeft, CheckCircle2, Cloud, Database, HardDrive, MapPinned, RefreshCw, ShieldCheck, Waves } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-provider";

type Health = {
  status: "ready" | "operational_local" | "configuration_required";
  service: string;
  timestamp: string;
  checks: {
    mongodb: { configured: boolean; connected: boolean };
    localStorage: { active: boolean; persistentForThisServer: boolean };
    cloudinary: { configured: boolean };
    googleMaps: { configured: boolean };
  };
};

export function SystemStatusPage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(true);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await fetch("/api/health", { cache: "no-store" });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Status information is unavailable");
      setHealth(payload); setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Status information is unavailable");
    } finally { setRefreshing(false); }
  }, []);

  useEffect(() => {
    const first = window.setTimeout(() => void load(), 0);
    const interval = window.setInterval(() => void load(), 30000);
    return () => { window.clearTimeout(first); window.clearInterval(interval); };
  }, [load]);

  const services = health ? [
    { icon: Database, name: "Operational database", description: health.checks.mongodb.connected ? "MongoDB is connected and serving live records." : health.checks.localStorage.active ? "Persistent local service storage is active." : "Database configuration needs attention.", ready: health.checks.mongodb.connected || health.checks.localStorage.active },
    { icon: HardDrive, name: "Local continuity storage", description: health.checks.localStorage.active ? "Reports and operations remain available on this server." : "The platform is using the primary database.", ready: health.checks.localStorage.active || health.checks.mongodb.connected },
    { icon: Cloud, name: "Photo evidence service", description: health.checks.cloudinary.configured ? "Secure incident and marketplace photo uploads are available." : "Photo uploads require configuration.", ready: health.checks.cloudinary.configured },
    { icon: MapPinned, name: "Location and mapping", description: health.checks.googleMaps.configured ? "Map pinning and location tools are available." : "Mapping requires configuration.", ready: health.checks.googleMaps.configured },
  ] : [];
  const available = services.filter((service) => service.ready).length;

  return <main className="theme-page min-h-screen">
    <header className="sticky top-0 z-30 border-b theme-line bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] backdrop-blur-xl"><div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6"><Link href="/" className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--accent-2)] text-[#173f35]"><Waves size={20}/></span><span><b className="block text-[11px]">ARUA SMART CITY</b><small className="text-[7px] uppercase tracking-[.17em] theme-muted">Service assurance</small></span></Link><div className="ml-auto flex items-center gap-2"><ThemeToggle/><Link href="/" className="focus-ring hidden h-9 items-center gap-2 rounded-xl border theme-line px-3 text-[9px] font-bold sm:flex"><ArrowLeft size={13}/> City overview</Link></div></div></header>
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid gap-5 lg:grid-cols-[1fr_330px] lg:items-end"><div><p className="text-[9px] font-bold uppercase tracking-[.18em] text-[var(--accent)]">Live platform assurance</p><h1 className="display-type mt-3 text-3xl tracking-[-.04em] sm:text-4xl">Arua service status</h1><p className="mt-3 max-w-2xl text-xs leading-6 theme-muted">Current availability of public reporting, operational storage, photo evidence and mapping services. This page refreshes every 30 seconds.</p></div><div aria-live="polite" className="theme-surface rounded-[18px] border p-4 shadow-[var(--shadow-soft)]"><div className="flex items-center gap-3"><span className={`grid h-10 w-10 place-items-center rounded-xl ${error?"bg-[#fff0eb] text-[#bd5938]":"bg-[#e9f5ee] text-[#34785a]"}`}>{error?<Activity size={18}/>:<CheckCircle2 size={18}/>}</span><span><small className="block text-[7px] font-bold uppercase tracking-wider theme-muted">Overall condition</small><b className="mt-1 block text-[10px]">{error?"Status check interrupted":health?.status==="ready"?"All primary services ready":"Core services operational"}</b></span></div><button onClick={()=>void load()} disabled={refreshing} className="mt-3 flex h-8 w-full items-center justify-center gap-2 rounded-lg bg-[var(--surface-2)] text-[8px] font-bold disabled:opacity-60"><RefreshCw className={refreshing?"animate-spin":""} size={12}/>{refreshing?"Checking services":"Refresh status"}</button></div></div>
      {error&&<div role="alert" className="mt-5 rounded-xl border border-[#efcfc3] bg-[#fff0eb] p-4 text-[10px] text-[#a84f31]">{error}</div>}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{services.map((service)=><section key={service.name} className="theme-surface rounded-[18px] border p-4"><div className="flex items-start justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--brand-2)]"><service.icon size={16}/></span><span className={`rounded-full px-2 py-1 text-[7px] font-bold ${service.ready?"bg-[#e9f5ee] text-[#327557]":"bg-[#fff0eb] text-[#b55737]"}`}>{service.ready?"AVAILABLE":"ATTENTION"}</span></div><h2 className="mt-4 text-[10px] font-bold">{service.name}</h2><p className="mt-2 text-[8px] leading-4 theme-muted">{service.description}</p></section>)}</div>
      {health&&<div className="mt-5 grid gap-3 lg:grid-cols-[1fr_310px]"><section className="theme-surface rounded-[18px] border p-4 sm:p-5"><div className="flex items-center gap-3"><ShieldCheck size={18} className="text-[var(--brand-2)]"/><div><h2 className="text-[11px] font-bold">Public service continuity</h2><p className="mt-1 text-[8px] theme-muted">{available} of {services.length} service capabilities are available.</p></div></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]"><div className="h-full rounded-full bg-gradient-to-r from-[#2f805e] to-[#9fcf62]" style={{width:`${available/services.length*100}%`}}/></div><p className="mt-4 text-[8px] leading-4 theme-muted">Last confirmed {new Date(health.timestamp).toLocaleString("en-UG",{dateStyle:"medium",timeStyle:"medium"})}. The status endpoint exposes configuration state only and never reveals credentials.</p></section><section className="rounded-[18px] bg-[#143b31] p-5 text-white"><Activity size={17} className="text-[#daf05b]"/><h2 className="mt-4 text-sm font-bold">Need assistance?</h2><p className="mt-2 text-[9px] leading-5 text-[#a2bcb2]">Public reporting remains available without an account. For urgent sanitation hazards, contact the City response line.</p><div className="mt-4 grid gap-2"><Link href="/report" className="flex h-9 items-center justify-center rounded-xl bg-[#daf05b] text-[8px] font-bold text-[#173f35]">Report an issue</Link><a href="tel:0800100066" className="flex h-9 items-center justify-center rounded-xl border border-white/15 text-[8px] font-bold">Call 0800 100 066</a></div></section></div>}
      <div className="mt-5 flex flex-wrap items-center gap-3 text-[8px] theme-muted"><span>Technical monitoring:</span><a href="/api/health" className="focus-ring rounded-lg px-2 py-1 font-bold text-[var(--brand-2)]">View machine-readable status</a><Link href="/accessibility" className="focus-ring rounded-lg px-2 py-1 font-bold text-[var(--brand-2)]">Accessibility support</Link></div>
    </section>
  </main>;
}
