"use client";

import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Camera,
  Check,
  ChevronDown,
  CircleCheckBig,
  Clock3,
  Droplets,
  Gift,
  HelpCircle,
  LayoutDashboard,
  Leaf,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Menu,
  Navigation,
  Plus,
  Recycle,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Store,
  Trophy,
  Truck,
  Users,
  Waves,
  X,
  Zap,
} from "lucide-react";
import { FormEvent, useMemo, useRef, useState } from "react";
import { ARUA_DIVISIONS, REPORT_TYPES } from "@/domain/arua";
import { ThemeToggle } from "@/components/theme-provider";

type Tab = "overview" | "map" | "marketplace" | "rewards";

const navItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "City overview", icon: LayoutDashboard },
  { id: "map", label: "Live issues map", icon: MapIcon },
  { id: "marketplace", label: "Recycling market", icon: Store },
  { id: "rewards", label: "My impact", icon: Trophy },
];

const incidents = [
  { type: "Blocked drain", place: "River Oli channel", division: "Central", age: "18 min", priority: "Emergency", color: "#f46845", x: "67%", y: "36%" },
  { type: "Illegal dumping", place: "Ediofe road junction", division: "Ayivu", age: "42 min", priority: "High", color: "#ef9d3c", x: "29%", y: "53%" },
  { type: "Overflowing bin", place: "Arua Central Market", division: "Central", age: "1 hr", priority: "Standard", color: "#279e72", x: "53%", y: "62%" },
];

const marketListings = [
  { material: "PET clear plastic", buyer: "Green Cycle Arua", price: "UGX 1,250", demand: "High demand", color: "bg-[#e1f5e9] text-[#276449]" },
  { material: "Mixed hard plastic", buyer: "West Nile Recyclers", price: "UGX 820", demand: "Pickup tomorrow", color: "bg-[#fff0dc] text-[#99621c]" },
  { material: "Sorted aluminium", buyer: "EcoMetals Uganda", price: "UGX 4,600", demand: "140 kg wanted", color: "bg-[#e8ecfa] text-[#52649b]" },
];

export function CityDashboard() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [trackValue, setTrackValue] = useState("");
  const [notice, setNotice] = useState("");

  async function trackReport(event: FormEvent) {
    event.preventDefault();
    if (!trackValue.trim()) return;
    setNotice("Looking up your report…");
    try {
      const response = await fetch(`/api/reports?trackingCode=${encodeURIComponent(trackValue.trim())}`);
      const payload = await response.json();
      setNotice(response.ok ? `${payload.data.trackingCode}: ${String(payload.data.status).replaceAll("_", " ")}` : payload.error);
    } catch {
      setNotice("Tracking is temporarily unavailable.");
    }
  }

  return (
    <div className="theme-page min-h-screen text-[#17231e]">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} open={sidebarOpen} close={() => setSidebarOpen(false)} />
      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center gap-3 border-b border-[#dde4e0] bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
          <button aria-label="Open navigation" className="rounded-xl border border-[#dce5e0] p-2.5 text-[#315347] lg:hidden" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <form onSubmit={trackReport} className="relative hidden max-w-[410px] flex-1 sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#799087]" size={18} />
            <input value={trackValue} onChange={(event) => setTrackValue(event.target.value)} className="h-11 w-full rounded-xl border border-[#e0e7e3] bg-[#f7f9f8] pl-11 pr-4 text-sm outline-none transition focus:border-[#84ae9c] focus:bg-white" placeholder="Track a report e.g. ARU-2026-…" aria-label="Tracking code" />
          </form>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden items-center gap-2 rounded-full bg-[#e9f5ed] px-3 py-2 text-xs font-semibold text-[#266143] md:flex"><span className="h-2 w-2 rounded-full bg-[#29a76e]" /> City operations live</span>
            <ThemeToggle />
            <button aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#dce5e0] bg-white text-[#315347]"><Bell size={19} /><span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-[#f46845]" /></button>
            <button className="flex items-center gap-2 rounded-xl p-1.5 pr-2 transition hover:bg-[#f3f6f4]">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#183f35] text-xs font-bold text-white">AK</span>
              <span className="hidden text-left md:block"><b className="block text-xs">Amina K.</b><span className="text-[11px] text-[#7d8d86]">Community member</span></span>
              <ChevronDown className="hidden text-[#7d8d86] md:block" size={14} />
            </button>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-7 lg:px-9 lg:py-8">
          {notice && <div className="mb-5 flex items-center justify-between rounded-xl border border-[#cde6d8] bg-[#edf8f1] px-4 py-3 text-sm text-[#275d45]"><span>{notice}</span><button aria-label="Dismiss" onClick={() => setNotice("")}><X size={16} /></button></div>}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.16em] text-[#779087]"><span className="h-px w-6 bg-[#f07b4a]" /> Thursday, 16 July</div>
              <h1 className="text-3xl font-semibold tracking-[-.04em] text-[#173c32] sm:text-[38px]">{activeTab === "overview" ? "Good afternoon, Amina" : activeTab === "map" ? "Live sanitation map" : activeTab === "marketplace" ? "Recycling marketplace" : "Your community impact"}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#71837b]">{activeTab === "overview" ? "Here is how Arua is moving today and where your attention can make a difference." : activeTab === "map" ? "See verified incidents, response teams, and emerging hotspots across both city divisions." : activeTab === "marketplace" ? "Transparent local prices. Direct buyers. Fairer value for every kilogram recovered." : "Every verified action helps your neighbourhood and moves Arua toward a cleaner future."}</p>
            </div>
            <button onClick={() => setReportOpen(true)} className="group flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#ff7745] px-5 text-sm font-bold text-white shadow-[0_10px_28px_rgba(255,119,69,.24)] transition hover:-translate-y-0.5 hover:bg-[#ed6938]"><Plus size={18} /> Report an issue <ArrowRight className="transition group-hover:translate-x-0.5" size={16} /></button>
          </div>

          {activeTab === "overview" && <Overview setTab={setActiveTab} />}
          {activeTab === "map" && <MapPanel />}
          {activeTab === "marketplace" && <Marketplace />}
          {activeTab === "rewards" && <Rewards />}
        </main>
      </div>
      {reportOpen && <ReportDialog close={() => setReportOpen(false)} />}
    </div>
  );
}

function Sidebar({ activeTab, setActiveTab, open, close }: { activeTab: Tab; setActiveTab: (tab: Tab) => void; open: boolean; close: () => void }) {
  return <>
    {open && <button onClick={close} className="fixed inset-0 z-40 bg-[#102a24]/50 backdrop-blur-sm lg:hidden" aria-label="Close navigation" />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-[#173f35] p-5 text-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between px-1 pb-7 pt-2">
        <div className="flex items-center gap-3"><span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-[#e5f35e] text-[#173f35]"><Leaf className="absolute -right-1 -top-1 rotate-[-25deg] opacity-50" size={24} /><Waves size={25} /></span><span><b className="block text-[16px] tracking-tight">ARUA SMART CITY</b><span className="text-[10px] uppercase tracking-[.2em] text-[#9eb9ae]">Clean · Green · Connected</span></span></div>
        <button onClick={close} className="lg:hidden"><X size={20} /></button>
      </div>
      <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#76988b]">Citizen portal</p>
      <nav className="space-y-1.5">
        {navItems.map((item) => <button key={item.id} onClick={() => { setActiveTab(item.id); close(); }} className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition ${activeTab === item.id ? "bg-white text-[#173f35] shadow-lg" : "text-[#bed0c9] hover:bg-white/8 hover:text-white"}`}><item.icon size={18} strokeWidth={activeTab === item.id ? 2.4 : 1.8} /> <span className="font-semibold">{item.label}</span>{activeTab === item.id && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#ff7745]" />}</button>)}
      </nav>
      <div className="mt-8 rounded-2xl border border-white/10 bg-[#204d42] p-4">
        <div className="mb-3 flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e6f45c] text-[#173f35]"><Sparkles size={18} /></span><span className="rounded-full bg-white/10 px-2 py-1 text-[10px] font-bold text-[#d9e6e1]">LEVEL 4</span></div>
        <b className="text-sm">Neighbourhood Guardian</b><p className="mt-1 text-xs leading-5 text-[#9db8ae]">180 points until your next community badge.</p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/20"><div className="h-full w-[68%] rounded-full bg-[#e6f45c]" /></div>
      </div>
      <div className="mt-auto space-y-1 pt-5">
        <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#a9c0b7] hover:bg-white/5 hover:text-white"><HelpCircle size={17} /> Help & support</button>
        <a href="/operations" className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#a9c0b7] hover:bg-white/5 hover:text-white"><Settings size={17} /> Staff operations</a>
        <a href="/auth/sign-in" className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm text-[#a9c0b7] hover:bg-white/5 hover:text-white"><ShieldCheck size={17} /> Sign in / register</a>
      </div>
      <div className="mt-4 flex items-center justify-between border-t border-white/10 px-2 pt-4 text-[10px] text-[#74958a]"><span>City response line</span><b className="text-[#c9d9d3]">0800 100 066</b></div>
    </aside>
  </>;
}

function Overview({ setTab }: { setTab: (tab: Tab) => void }) {
  return <div className="animate-enter space-y-5">
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Metric icon={CircleCheckBig} value="76" label="Resolved this week" detail="12 more than last week" tone="green" />
      <Metric icon={Clock3} value="3h 18m" label="Average response" detail="21% faster citywide" tone="blue" />
      <Metric icon={Truck} value="8 / 11" label="Teams active now" detail="2 responding nearby" tone="orange" />
      <Metric icon={Leaf} value="82" label="City cleanliness" detail="+4 points this month" tone="lime" />
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.62fr_.92fr]">
      <section className="overflow-hidden rounded-[22px] border border-[#dfe6e2] bg-white shadow-[0_8px_30px_rgba(30,65,52,.045)]">
        <div className="flex items-center justify-between border-b border-[#edf0ee] px-5 py-4 sm:px-6"><div><h2 className="text-[17px] font-bold tracking-tight text-[#1e3d34]">Priority incidents</h2><p className="mt-1 text-xs text-[#829189]">Live reports requiring operational attention</p></div><button onClick={() => setTab("map")} className="flex items-center gap-1.5 text-xs font-bold text-[#39725d]">Open live map <ArrowRight size={14} /></button></div>
        <div className="grid md:grid-cols-[1.05fr_.95fr]">
          <div className="divide-y divide-[#edf0ee]">
            {incidents.map((item) => <div key={item.place} className="group flex gap-3.5 px-5 py-[17px] transition hover:bg-[#fafcfb] sm:px-6"><span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: item.color, boxShadow: `0 0 0 5px ${item.color}18` }} /><div className="min-w-0 flex-1"><div className="flex items-start justify-between gap-3"><b className="truncate text-sm text-[#243f36]">{item.type}</b><span className="shrink-0 text-[11px] text-[#91a098]">{item.age}</span></div><p className="mt-1 truncate text-xs text-[#73847c]"><MapPin className="mr-1 inline" size={12} />{item.place} · {item.division}</p></div><ArrowRight className="self-center text-[#b2beb8] transition group-hover:translate-x-0.5 group-hover:text-[#4d7767]" size={15} /></div>)}
            <div className="flex items-center gap-3 px-5 py-4 text-xs text-[#668078] sm:px-6"><ShieldCheck size={17} className="text-[#369169]" /><span><b className="text-[#315347]">Auto-prioritised</b> by severity, incident type and nearby public facilities.</span></div>
          </div>
          <MiniMap />
        </div>
      </section>
      <section className="relative overflow-hidden rounded-[22px] bg-[#193f35] p-6 text-white shadow-[0_12px_38px_rgba(24,62,52,.16)] soft-grid">
        <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-[#e6f45c]/10" />
        <div className="relative flex items-center justify-between"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#99b5ab]">Your neighbourhood</p><h2 className="mt-2 text-xl font-semibold">Mvara Ward</h2></div><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/10 text-[#e6f45c]"><Leaf size={21} /></span></div>
        <div className="relative my-6 flex items-end gap-4"><span className="text-5xl font-semibold tracking-[-.06em]">86</span><span className="mb-1.5 rounded-full bg-[#e6f45c] px-2.5 py-1 text-[10px] font-extrabold text-[#173f35]">VERY GOOD</span></div>
        <div className="relative grid grid-cols-3 gap-2 border-y border-white/10 py-4 text-center"><div><b className="block text-sm">92%</b><span className="text-[10px] text-[#92afa4]">Collection</span></div><div className="border-x border-white/10"><b className="block text-sm">4.2h</b><span className="text-[10px] text-[#92afa4]">Response</span></div><div><b className="block text-sm">7</b><span className="text-[10px] text-[#92afa4]">Open</span></div></div>
        <div className="relative mt-5"><div className="mb-2 flex justify-between text-[11px]"><span className="text-[#9bb6ac]">Monthly cleanliness goal</span><b>86 / 90</b></div><div className="h-2 overflow-hidden rounded-full bg-black/20"><div className="h-full w-[86%] rounded-full bg-gradient-to-r from-[#70d49e] to-[#e6f45c]" /></div></div>
        <p className="relative mt-4 text-xs leading-5 text-[#a9c1b8]">Mvara moved up <b className="text-white">3 places</b> in the city ranking this month.</p>
      </section>
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.12fr_.88fr]">
      <section className="rounded-[22px] border border-[#dfe6e2] bg-white p-5 shadow-[0_8px_30px_rgba(30,65,52,.045)] sm:p-6">
        <div className="mb-6 flex items-center justify-between"><div><h2 className="text-[17px] font-bold text-[#1e3d34]">Resolution trend</h2><p className="mt-1 text-xs text-[#829189]">Reports received and closed over 7 days</p></div><select className="rounded-lg border border-[#e1e7e4] px-2.5 py-2 text-xs text-[#5e756b]"><option>This week</option><option>This month</option></select></div>
        <div className="relative flex h-[168px] items-end gap-3 border-b border-[#e8ecea] px-1 sm:gap-5">{[42, 68, 51, 82, 63, 91, 76].map((height, index) => <div key={index} className="group flex h-full flex-1 items-end justify-center gap-1"><div className="w-[36%] rounded-t bg-[#dcece4] transition group-hover:bg-[#bdddc9]" style={{ height: `${height}%` }} /><div className="w-[36%] rounded-t bg-[#2e8061] transition group-hover:bg-[#ff7745]" style={{ height: `${Math.max(24, height - 13 + index * 2)}%` }} /></div>)}</div>
        <div className="mt-3 flex justify-around text-[10px] text-[#8a9891]">{["Fri", "Sat", "Sun", "Mon", "Tue", "Wed", "Today"].map((day) => <span key={day}>{day}</span>)}</div>
        <div className="mt-5 flex gap-5 text-[11px] text-[#6f8279]"><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-[#dcece4]" />Received</span><span><i className="mr-2 inline-block h-2.5 w-2.5 rounded-sm bg-[#2e8061]" />Resolved</span><b className="ml-auto text-[#277552]">84% resolution rate</b></div>
      </section>
      <section className="rounded-[22px] border border-[#dfe6e2] bg-white p-5 shadow-[0_8px_30px_rgba(30,65,52,.045)] sm:p-6"><div className="mb-5 flex items-start justify-between"><div><h2 className="text-[17px] font-bold text-[#1e3d34]">Teams nearby</h2><p className="mt-1 text-xs text-[#829189]">Live field response status</p></div><span className="rounded-full bg-[#edf7f1] px-2.5 py-1 text-[10px] font-bold text-[#27835d]">8 ACTIVE</span></div>
        <div className="space-y-3">{[["Drainage Unit 02", "River Oli · En route", "8 min", Droplets, "bg-[#e5f1fb] text-[#397aa2]"], ["Clean Team 04", "Central Market · Working", "On site", Users, "bg-[#e7f5ec] text-[#328161]"], ["Truck ARU 017", "Ediofe Road · Assigned", "14 min", Truck, "bg-[#fff0e6] text-[#c37037]"]].map(([name, location, eta, Icon, color]) => { const TeamIcon = Icon as typeof Truck; return <div key={String(name)} className="flex items-center gap-3 rounded-xl border border-[#edf0ee] p-3"><span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><TeamIcon size={18} /></span><span className="min-w-0 flex-1"><b className="block truncate text-xs text-[#315047]">{String(name)}</b><span className="block truncate pt-1 text-[11px] text-[#84928b]">{String(location)}</span></span><b className="text-[10px] text-[#59736a]">{String(eta)}</b></div>; })}</div>
      </section>
    </div>
  </div>;
}

function Metric({ icon: Icon, value, label, detail, tone }: { icon: typeof Leaf; value: string; label: string; detail: string; tone: string }) {
  const styles: Record<string, string> = { green: "bg-[#e5f4eb] text-[#277854]", blue: "bg-[#e7f2f7] text-[#34718c]", orange: "bg-[#fff0e7] text-[#ca6b36]", lime: "bg-[#f3f7d7] text-[#6f7927]" };
  return <div className="rounded-[20px] border border-[#dfe6e2] bg-white p-5 shadow-[0_8px_28px_rgba(30,65,52,.04)] transition hover:-translate-y-0.5"><div className="mb-4 flex items-start justify-between"><span className={`grid h-10 w-10 place-items-center rounded-xl ${styles[tone]}`}><Icon size={19} /></span><span className="flex items-center gap-1 text-[10px] font-bold text-[#3f896b]"><ArrowRight className="-rotate-45" size={12} /> LIVE</span></div><div className="text-2xl font-semibold tracking-[-.04em] text-[#173f35]">{value}</div><div className="mt-1 text-xs font-semibold text-[#4f675e]">{label}</div><div className="mt-3 text-[10px] text-[#87958e]">{detail}</div></div>;
}

function MiniMap({ large = false }: { large?: boolean }) {
  return <div className={`map-surface relative overflow-hidden ${large ? "min-h-[520px] rounded-[22px] border border-[#dfe6e2]" : "min-h-[270px] border-l border-[#edf0ee]"}`}>
    <svg className="map-river absolute inset-0 h-full w-full" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true"><path d="M-10 80 C80 30, 122 150, 205 110 S315 62, 420 145" fill="none" stroke="#8bc6d9" strokeWidth="7" opacity=".78"/><path d="M-10 80 C80 30, 122 150, 205 110 S315 62, 420 145" fill="none" stroke="#dff4fa" strokeWidth="2" opacity=".85"/></svg>
    <span className="absolute left-[8%] top-[9%] rounded bg-white/80 px-2 py-1 text-[9px] font-bold text-[#6c8177] shadow-sm">AYIVU DIVISION</span><span className="absolute bottom-[10%] right-[8%] rounded bg-white/80 px-2 py-1 text-[9px] font-bold text-[#6c8177] shadow-sm">CENTRAL DIVISION</span>
    {incidents.map((item) => <button key={item.place} aria-label={`${item.type} at ${item.place}`} className="pulse-ring absolute grid h-6 w-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[3px] border-white text-white shadow-md" style={{ background: item.color, color: item.color, left: item.x, top: item.y }}><span className="h-1.5 w-1.5 rounded-full bg-white" /></button>)}
    <div className="absolute bottom-3 left-3 flex gap-1 rounded-lg bg-white p-1 shadow-lg"><button className="grid h-7 w-7 place-items-center rounded bg-[#f2f5f3] text-[#385e50]">+</button><button className="grid h-7 w-7 place-items-center rounded bg-[#f2f5f3] text-[#385e50]">−</button></div>
    <div className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-lg bg-white text-[#315d4d] shadow-lg"><LocateFixed size={15} /></div>
  </div>;
}

function MapPanel() { return <div className="animate-enter grid gap-5 xl:grid-cols-[1fr_340px]"><MiniMap large /><div className="space-y-4"><div className="rounded-[20px] border border-[#dfe6e2] bg-white p-5"><div className="flex items-center justify-between"><b className="text-sm text-[#29493e]">Map layers</b><Settings size={16} className="text-[#84968e]" /></div><div className="mt-4 space-y-2">{[["Open reports", "26", "#f17648"], ["Response teams", "8", "#347ea0"], ["Resolved today", "14", "#329269"], ["Recurring hotspots", "6", "#9a6bb3"]].map(([label, count, color]) => <label key={label} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#eef1ef] p-3"><input type="checkbox" defaultChecked className="accent-[#286e54]" /><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} /><span className="flex-1 text-xs text-[#546c63]">{label}</span><b className="text-xs text-[#29493e]">{count}</b></label>)}</div></div><div className="rounded-[20px] bg-[#193f35] p-5 text-white"><div className="flex items-center gap-2 text-[#dceb72]"><Zap size={17} /><b className="text-xs uppercase tracking-wider">Hotspot signal</b></div><h3 className="mt-4 text-lg font-semibold">River Oli corridor</h3><p className="mt-2 text-xs leading-5 text-[#a8c1b7]">4 blocked-drain reports in 14 days. Preventive desilting is recommended before the next heavy rainfall.</p><button className="mt-5 flex items-center gap-2 text-xs font-bold text-white">View hotspot history <ArrowRight size={14} /></button></div></div></div>; }

function Marketplace() { const [dialog,setDialog]=useState<"listing"|"pickup"|null>(null); return <div className="animate-enter"><div className="mb-5 grid gap-4 md:grid-cols-3"><Metric icon={Recycle} value="3,840 kg" label="Materials listed" detail="Across Arua this week" tone="green" /><Metric icon={Store} value="12" label="Verified buyers" detail="Transparent pricing active" tone="blue" /><Metric icon={Truck} value="18" label="Pickups scheduled" detail="Next 48 hours" tone="orange" /></div><div className="grid gap-5 lg:grid-cols-[1fr_340px]"><section className="rounded-[22px] border border-[#dfe6e2] bg-white p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h2 className="text-lg font-bold text-[#23463a]">Best buyer offers today</h2><p className="mt-1 text-xs text-[#83928b]">Verified demand, updated by local recyclers</p></div><button onClick={()=>setDialog("listing")} className="rounded-xl bg-[#173f35] px-4 py-2.5 text-xs font-bold text-white">List material</button></div><div className="space-y-3">{marketListings.map((listing) => <div key={listing.material} className="flex flex-col gap-4 rounded-2xl border border-[#e7ece9] p-4 sm:flex-row sm:items-center"><span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${listing.color}`}><Recycle size={21} /></span><span className="flex-1"><b className="block text-sm text-[#29493e]">{listing.material}</b><span className="mt-1 block text-xs text-[#87968f]">Buying: {listing.buyer}</span></span><span><b className="block text-sm text-[#1e5d46]">{listing.price}<small className="font-normal text-[#8a9892]"> / kg</small></b><span className="mt-1 block text-[10px] font-bold uppercase tracking-wider text-[#dd7646]">{listing.demand}</span></span><button onClick={()=>setDialog("pickup")} className="rounded-xl border border-[#dbe5df] px-4 py-2.5 text-xs font-bold text-[#315c4c]">Request pickup</button></div>)}</div></section><section className="rounded-[22px] bg-[#ffefe5] p-6"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[#e66f3b]"><Truck size={20} /></span><h2 className="mt-6 text-xl font-semibold text-[#3c4b42]">Need a community pickup?</h2><p className="mt-3 text-sm leading-6 text-[#758078]">Combine materials with neighbours and connect directly to a verified collector.</p><button onClick={()=>setDialog("pickup")} className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff7745] py-3 text-xs font-bold text-white">Request a pickup <ArrowRight size={15} /></button><div className="mt-5 border-t border-[#efd9cb] pt-5 text-xs text-[#7d817c]"><b className="block text-[#535f57]">Next Mvara route</b><span className="mt-1 block">Saturday · 09:00–12:00</span></div></section></div>{dialog&&<MarketDialog mode={dialog} close={()=>setDialog(null)}/>}</div>; }

function MarketDialog({mode,close}:{mode:"listing"|"pickup";close:()=>void}) { const [message,setMessage]=useState(""); const [loading,setLoading]=useState(false); async function submit(event:FormEvent<HTMLFormElement>){event.preventDefault();setLoading(true);setMessage("");const data=Object.fromEntries(new FormData(event.currentTarget));const common={material:data.material,quantityKg:Number(data.quantityKg),divisionId:data.divisionId,ward:data.ward,latitude:3.0303,longitude:30.91};const payload=mode==="listing"?{...common,askingPriceUgxPerKg:Number(data.price),pickupRequired:true,photos:[]}:{...common,address:data.address,preferredDate:data.preferredDate,notes:data.notes};try{const response=await fetch(mode==="listing"?"/api/marketplace/listings":"/api/marketplace/pickups",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok)throw new Error(result.error);setMessage(mode==="listing"?"Your material is now visible to verified buyers.":`Pickup requested. Code: ${result.data.collectionCode}`);}catch(error){setMessage(error instanceof Error?`${error.message}. Sign in first if you do not have an active session.`:"Unable to continue");}finally{setLoading(false);}}return <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#102a24]/60 p-0 backdrop-blur-sm sm:items-center sm:p-5"><div className="w-full max-w-lg rounded-t-[24px] bg-white p-6 shadow-2xl sm:rounded-[24px]"><div className="flex items-start justify-between"><div><p className="text-[10px] font-bold uppercase tracking-wider text-[#dc6e3d]">Circular economy</p><h3 className="mt-2 text-xl font-semibold text-[#24473a]">{mode==="listing"?"List recyclable material":"Request a collection"}</h3></div><button onClick={close} className="rounded-lg bg-[#f1f5f3] p-2"><X size={16}/></button></div><form onSubmit={submit} className="mt-6 grid gap-4"><div className="grid grid-cols-2 gap-4"><Field label="Material"><select name="material" className="input-style"><option value="pet_plastic">PET clear plastic</option><option value="hdpe_plastic">HDPE plastic</option><option value="mixed_plastic">Mixed plastic</option><option value="paper">Paper</option><option value="metal">Metal</option><option value="glass">Glass</option><option value="organic_compost">Organic compost</option></select></Field><Field label="Quantity (kg)"><input name="quantityKg" type="number" min="1" required className="input-style"/></Field></div>{mode==="listing"?<Field label="Asking price (UGX / kg)"><input name="price" type="number" min="0" required className="input-style"/></Field>:<><Field label="Pickup address"><input name="address" required className="input-style" placeholder="Street, landmark or collection point"/></Field><div className="grid grid-cols-2 gap-4"><Field label="Preferred date"><input name="preferredDate" type="date" required className="input-style"/></Field><Field label="Notes"><input name="notes" className="input-style" placeholder="Access details"/></Field></div></>}<div className="grid grid-cols-2 gap-4"><Field label="Division"><select name="divisionId" className="input-style"><option value="arua-central">Arua Central</option><option value="ayivu">Ayivu</option></select></Field><Field label="Ward"><input name="ward" required className="input-style" placeholder="Ward"/></Field></div>{message&&<p className="rounded-xl bg-[#eef7f2] p-3 text-xs text-[#316b52]">{message}</p>}<button disabled={loading} className="mt-2 rounded-xl bg-[#173f35] py-3.5 text-xs font-bold text-white disabled:opacity-60">{loading?"Submitting…":mode==="listing"?"Publish listing":"Schedule pickup"}</button></form></div></div>}

function Rewards() { return <div className="animate-enter grid gap-5 lg:grid-cols-[1.2fr_.8fr]"><section className="relative overflow-hidden rounded-[24px] bg-[#193f35] p-7 text-white soft-grid sm:p-9"><span className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#e6f45c]/10" /><p className="text-xs font-bold uppercase tracking-[.18em] text-[#a0b9b0]">Community contribution</p><div className="relative mt-6 flex flex-col gap-7 sm:flex-row sm:items-end sm:justify-between"><div><div className="text-6xl font-semibold tracking-[-.06em]">1,280</div><p className="mt-2 text-sm text-[#afc4bd]">impact points earned</p></div><div className="rounded-2xl border border-white/10 bg-white/5 p-4 sm:w-60"><div className="flex justify-between text-xs"><span>Level 4</span><b>320 / 500</b></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-black/20"><div className="h-full w-[64%] rounded-full bg-[#e6f45c]" /></div><p className="mt-3 text-[11px] text-[#a9bfb6]">180 points to Clean City Champion</p></div></div><div className="relative mt-9 grid grid-cols-3 gap-3"><div className="rounded-xl bg-white/7 p-4"><b className="text-xl">11</b><span className="mt-1 block text-[10px] text-[#9eb7ad]">Reports verified</span></div><div className="rounded-xl bg-white/7 p-4"><b className="text-xl">8</b><span className="mt-1 block text-[10px] text-[#9eb7ad]">Cleanups completed</span></div><div className="rounded-xl bg-white/7 p-4"><b className="text-xl">#24</b><span className="mt-1 block text-[10px] text-[#9eb7ad]">City rank</span></div></div></section><section className="rounded-[24px] border border-[#dfe6e2] bg-white p-6"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-[#29493e]">Badges</h2><Gift size={19} className="text-[#d97648]" /></div><div className="mt-6 grid grid-cols-2 gap-3">{[["First Responder", ShieldCheck, "bg-[#e7f5ec] text-[#2b805c]"], ["Drain Defender", Droplets, "bg-[#e5f1fb] text-[#36789b]"], ["Waste Watcher", Recycle, "bg-[#f3f7d7] text-[#737e2b]"], ["City Champion", Trophy, "bg-[#f4f4f4] text-[#a2aaa6]"]].map(([label, Icon, color], index) => { const BadgeIcon = Icon as typeof Trophy; return <div key={String(label)} className={`rounded-2xl border p-4 text-center ${index === 3 ? "border-dashed border-[#dfe4e1] opacity-70" : "border-[#edf0ee]"}`}><span className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${color}`}><BadgeIcon size={21} /></span><b className="mt-3 block text-xs text-[#3b554b]">{String(label)}</b><span className="mt-1 block text-[10px] text-[#94a099]">{index === 3 ? "Locked · 180 pts" : "Earned"}</span></div>; })}</div></section></div>; }

function ReportDialog({ close }: { close: () => void }) {
  const [step, setStep] = useState(1);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [trackingCode, setTrackingCode] = useState("");
  const [division, setDivision] = useState("arua-central");
  const [location, setLocation] = useState({ latitude: 3.0303, longitude: 30.91 });
  const [imageName, setImageName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const wards = useMemo(() => ARUA_DIVISIONS.find((item) => item.id === division)?.wards ?? [], [division]);

  function useCurrentLocation() {
    if (!navigator.geolocation) return setMessage("Location is not supported on this device.");
    setMessage("Getting your precise location…");
    navigator.geolocation.getCurrentPosition((position) => { setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude }); setMessage("Location pinned successfully."); }, () => setMessage("We could not access your location. You can enter the place name instead."), { enableHighAccuracy: true, timeout: 10000 });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < 2) return setStep(2);
    const form = new FormData(event.currentTarget);
    setStatus("loading"); setMessage("");
    try {
      const media: {url:string;publicId:string;resourceType:"image"}[] = [];
      if (imageFile) {
        const signResponse = await fetch("/api/uploads/signature", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        const signed = await signResponse.json(); if (!signResponse.ok) throw new Error(signed.error || "Photo upload is not configured");
        const upload = new FormData(); upload.append("file", imageFile); upload.append("api_key", signed.data.apiKey); upload.append("timestamp", String(signed.data.timestamp)); upload.append("signature", signed.data.signature); upload.append("folder", signed.data.folder); upload.append("public_id", signed.data.publicId);
        const cloudResponse = await fetch(`https://api.cloudinary.com/v1_1/${signed.data.cloudName}/image/upload`, { method: "POST", body: upload }); const cloud = await cloudResponse.json(); if (!cloudResponse.ok) throw new Error(cloud.error?.message || "Photo upload failed"); media.push({ url: cloud.secure_url, publicId: cloud.public_id, resourceType: "image" });
      }
      const payload = { reporterName: form.get("reporterName"), reporterPhone: form.get("reporterPhone"), reporterEmail: form.get("reporterEmail"), type: form.get("type"), severity: form.get("severity"), description: form.get("description"), divisionId: division, ward: form.get("ward"), address: form.get("address"), latitude: location.latitude, longitude: location.longitude, nearbyLandmark: form.get("nearbyLandmark"), consentToContact: true, media };
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not send report");
      setTrackingCode(result.data.trackingCode); setStatus("success");
    } catch (error) { setStatus("error"); setMessage(error instanceof Error ? error.message : "Could not send report"); }
  }

  return <div className="fixed inset-0 z-[70] flex items-end justify-center bg-[#102a24]/60 p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true" aria-labelledby="report-title">
    <div className="animate-enter max-h-[96vh] w-full max-w-[700px] overflow-y-auto rounded-t-[26px] bg-white shadow-2xl sm:rounded-[26px]">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#e8ece9] bg-white/95 px-5 py-4 backdrop-blur sm:px-7"><div><p className="text-[10px] font-bold uppercase tracking-[.17em] text-[#dd7140]">Citizen report · Step {step} of 2</p><h2 id="report-title" className="mt-1 text-xl font-semibold text-[#1c4135]">{status === "success" ? "Report received" : step === 1 ? "What needs attention?" : "Pin the place & your contact"}</h2></div><button onClick={close} className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2f5f3] text-[#5f776d]" aria-label="Close"><X size={18} /></button></div>
      {status === "success" ? <div className="p-7 text-center sm:p-10"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e4f5eb] text-[#2b8a61]"><Check size={36} /></span><h3 className="mt-6 text-2xl font-semibold text-[#1f4438]">Thank you for looking out for Arua.</h3><p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#74857d]">Your report has entered the verification queue. Keep this tracking code to follow every response stage.</p><div className="mx-auto mt-6 max-w-sm rounded-2xl border border-dashed border-[#9abdad] bg-[#f4faf6] px-5 py-4"><span className="text-[10px] font-bold uppercase tracking-widest text-[#7c958a]">Tracking code</span><b className="mt-1 block font-mono text-xl text-[#1e5e46]">{trackingCode}</b></div><button onClick={close} className="mt-7 rounded-xl bg-[#173f35] px-6 py-3 text-sm font-bold text-white">Return to dashboard</button></div> :
      <form ref={formRef} onSubmit={submit} className="p-5 sm:p-7">
        <div className="mb-7 flex gap-2"><span className="h-1.5 flex-1 rounded-full bg-[#2c7559]" /><span className={`h-1.5 flex-1 rounded-full ${step === 2 ? "bg-[#2c7559]" : "bg-[#e4eae6]"}`} /></div>
        <div className={step === 1 ? "grid gap-5" : "hidden"}>
          <Field label="Issue type"><select name="type" required className="input-style"><option value="">Choose the sanitation issue</option>{REPORT_TYPES.map((type) => <option value={type.value} key={type.value}>{type.label}</option>)}</select></Field>
          <div className="grid gap-5 sm:grid-cols-2"><Field label="How severe is it?"><select name="severity" defaultValue="medium" required className="input-style"><option value="low">Low, can be scheduled</option><option value="medium">Medium, needs attention</option><option value="high">High, public risk</option><option value="critical">Critical, active danger</option></select></Field><Field label="Nearby public place"><select name="nearbyLandmark" defaultValue="none" className="input-style"><option value="none">None or not sure</option><option value="school">School</option><option value="hospital">Hospital or clinic</option><option value="market">Market</option><option value="major_road">Major road</option><option value="water_source">Water source</option></select></Field></div>
          <Field label="Describe what you can see" hint="Please avoid including private information."><textarea name="description" required minLength={10} rows={4} className="input-style resize-none" placeholder="Example: The drain is completely blocked with plastic waste and water is entering the road…" /></Field>
          <label className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-[#b9ccc3] bg-[#f8fbf9] p-4 transition hover:border-[#65a087] hover:bg-[#f2f9f5]"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[#39765d] shadow-sm"><Camera size={20} /></span><span className="flex-1"><b className="block text-xs text-[#365548]">{imageName || "Add clear photos"}</b><span className="mt-1 block text-[11px] text-[#89968f]">One photo in this release · JPG, PNG or HEIC</span></span><span className="rounded-lg border border-[#dfe7e3] bg-white px-3 py-2 text-[11px] font-bold text-[#426656]">Browse</span><input type="file" accept="image/*" className="hidden" onChange={(event) => { const file=event.target.files?.[0]??null; setImageFile(file); setImageName(file?.name ?? ""); }} /></label>
        </div>
        <div className={step === 2 ? "grid gap-5" : "hidden"}>
          <div className="grid gap-5 sm:grid-cols-2"><Field label="Division"><select value={division} onChange={(event) => setDivision(event.target.value)} className="input-style"><option value="arua-central">Arua Central Division</option><option value="ayivu">Ayivu Division</option></select></Field><Field label="Ward"><select name="ward" required className="input-style">{wards.map((ward) => <option key={ward}>{ward}</option>)}</select></Field></div>
          <Field label="Place or nearby landmark"><input name="address" required className="input-style" placeholder="e.g. River Oli channel near Weatherhead Park" /></Field>
          <div className="relative overflow-hidden rounded-2xl border border-[#dce5e0]"><MiniMap /><div className="absolute inset-x-3 bottom-3"><button type="button" onClick={useCurrentLocation} className="flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-[#275d49] shadow-lg"><Navigation size={15} /> Use my precise GPS location</button></div></div>
          <div className="grid gap-5 sm:grid-cols-2"><Field label="Your name"><input name="reporterName" required minLength={2} className="input-style" placeholder="Amina Draku" /></Field><Field label="Phone number"><input name="reporterPhone" required minLength={9} className="input-style" placeholder="e.g. 0772 000 000" /></Field></div>
          <Field label="Email (optional)"><input name="reporterEmail" type="email" className="input-style" placeholder="amina.draku@example.com" /></Field>
        </div>
        {message && <div className={`mt-5 rounded-xl px-4 py-3 text-xs ${status === "error" ? "bg-[#fff0eb] text-[#a94b2e]" : "bg-[#edf7f1] text-[#2b6b50]"}`}>{message}</div>}
        <div className="mt-7 flex items-center justify-between border-t border-[#edf0ee] pt-5"><button type="button" onClick={step === 1 ? close : () => setStep(1)} className="flex items-center gap-2 px-2 py-2 text-xs font-bold text-[#667c72]"><ArrowLeft size={15} /> {step === 1 ? "Cancel" : "Back"}</button><button disabled={status === "loading"} className="flex items-center gap-2 rounded-xl bg-[#ff7745] px-5 py-3 text-xs font-bold text-white disabled:opacity-60">{status === "loading" ? "Sending securely…" : step === 1 ? "Continue to location" : "Submit city report"}<ArrowRight size={15} /></button></div>
      </form>}
    </div>
  </div>;
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) { return <label className="block"><span className="mb-2 flex items-center justify-between text-xs font-bold text-[#3b584d]"><span>{label}</span>{hint && <small className="font-normal text-[#96a29c]">{hint}</small>}</span>{children}</label>; }
