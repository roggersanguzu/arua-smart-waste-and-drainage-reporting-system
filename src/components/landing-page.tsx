"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Accessibility,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Droplets,
  Languages,
  Leaf,
  Mail,
  MapPin,
  Menu,
  Monitor,
  Moon,
  Phone,
  Recycle,
  ShieldCheck,
  Sparkles,
  Sun,
  Truck,
  Type,
  Users,
  Waves,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { ThemeToggle, useTheme } from "@/components/theme-provider";

const incidentTypes = [
  { icon: Droplets, title: "Blocked drainage", text: "Obstructions, damaged channels and rising water", tone: "#4698b4" },
  { icon: Recycle, title: "Illegal dumping", text: "Unlawful waste sites and hazardous disposal", tone: "#e17443" },
  { icon: Truck, title: "Missed collection", text: "Overflowing bins and delayed collection routes", tone: "#5c9a70" },
  { icon: Waves, title: "Flood risk", text: "Active flooding and urgent water-flow hazards", tone: "#7768b0" },
];

export function LandingPage() {
  const [menu, setMenu] = useState(false);
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  return (
    <main className="theme-page min-h-screen overflow-hidden">
      <a href="#main-content" className="focus-ring fixed left-4 top-3 z-[80] -translate-y-20 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold text-white transition focus:translate-y-0">Skip to main content</a>

      <div className="hidden border-b border-white/10 bg-[#0e3027] text-[#c5d8cf] lg:block">
        <div className="mx-auto flex h-8 max-w-[1280px] items-center px-6 text-[9px] font-semibold uppercase tracking-[.12em]">
          <span className="flex items-center gap-2"><CircleDot size={11} className="text-[#daf05b]" /> City response services operational</span>
          <span className="ml-6 text-[#789c8e]">Arua Central and Ayivu Division</span>
          <div className="ml-auto flex items-center gap-5">
            <a href="tel:0800100066" className="flex items-center gap-1.5 hover:text-white"><Phone size={11} /> Toll-free: 0800 100 066</a>
            <button onClick={() => setAccessibilityOpen(!accessibilityOpen)} className="flex items-center gap-1.5 hover:text-white"><Accessibility size={12} /> Accessibility</button>
            <button className="flex items-center gap-1.5 hover:text-white"><Languages size={12} /> English <ChevronDown size={10} /></button>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b theme-line bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1280px] items-center px-4 sm:px-6">
          <Brand />
          <nav aria-label="Main navigation" className="ml-auto hidden items-center gap-1 lg:flex">
            <NavLink href="#services">Report services</NavLink>
            <NavLink href="#response">How response works</NavLink>
            <NavLink href="#recycling">Recycling economy</NavLink>
            <NavLink href="/track">Track a case</NavLink>
            <NavLink href="/portal">Community portal</NavLink>
          </nav>
          <div className="ml-3 hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <Link href="/auth/sign-in" className="focus-ring rounded-xl px-3.5 py-2.5 text-xs font-bold theme-soft transition hover:bg-[var(--surface-2)]">Sign in</Link>
            <Link href="/report" className="focus-ring flex h-9 items-center gap-2 rounded-xl bg-[var(--accent)] px-3.5 text-[11px] font-bold text-white shadow-[0_8px_24px_rgba(255,116,66,.22)] transition hover:-translate-y-0.5">Report an issue <ArrowUpRight size={13} /></Link>
          </div>
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <button onClick={() => setMenu(!menu)} aria-expanded={menu} aria-label="Toggle navigation" className="focus-ring grid h-10 w-10 place-items-center rounded-xl border theme-line theme-surface">{menu ? <X size={19} /> : <Menu size={19} />}</button>
          </div>
        </div>
        {menu && <div className="theme-surface border-t theme-line px-4 pb-5 pt-3 lg:hidden"><nav className="mx-auto grid max-w-[1280px] gap-1 text-sm font-semibold"><a onClick={() => setMenu(false)} href="#services" className="rounded-xl px-3 py-3 hover:bg-[var(--surface-2)]">Report services</a><a onClick={() => setMenu(false)} href="#response" className="rounded-xl px-3 py-3 hover:bg-[var(--surface-2)]">How response works</a><a onClick={() => setMenu(false)} href="#recycling" className="rounded-xl px-3 py-3 hover:bg-[var(--surface-2)]">Recycling economy</a><Link href="/track" className="rounded-xl px-3 py-3 hover:bg-[var(--surface-2)]">Track a case</Link><Link href="/portal" className="rounded-xl px-3 py-3 hover:bg-[var(--surface-2)]">Community portal</Link><div className="mt-2 grid grid-cols-2 gap-2"><Link href="/auth/sign-in" className="rounded-xl border theme-line px-4 py-3 text-center">Sign in</Link><Link href="/report" className="rounded-xl bg-[var(--accent)] px-4 py-3 text-center font-bold text-white">Report now</Link></div><button onClick={() => setAccessibilityOpen(!accessibilityOpen)} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[var(--surface-2)] px-4 py-3"><Accessibility size={15} /> Accessibility settings</button></nav></div>}
      </header>

      {accessibilityOpen && <AccessibilityPanel close={() => setAccessibilityOpen(false)} />}

      <section id="main-content" className="relative border-b theme-line bg-[var(--brand)] text-white">
        <div className="absolute inset-0 soft-grid opacity-20" />
        <div className="hero-orb pointer-events-none absolute -left-28 top-10 h-72 w-72 rounded-full bg-[#daf05b]/8 blur-3xl" />
        <div className="relative mx-auto grid min-h-[610px] max-w-[1440px] lg:grid-cols-[minmax(0,1.08fr)_minmax(0,.92fr)] xl:grid-cols-[minmax(0,1.12fr)_minmax(0,.88fr)]">
          <div className="relative z-10 flex min-w-0 flex-col justify-center px-5 py-14 sm:px-10 lg:pl-[max(48px,calc((100vw-1280px)/2))] lg:pr-10 xl:pr-16">
            <span className="hero-reveal hero-delay-1 inline-flex w-fit items-center gap-2 rounded-full border border-white/12 bg-white/6 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#d7e6e0]"><Sparkles size={12} className="text-[var(--accent-2)]" /> Arua&apos;s shared sanitation response platform</span>
            <h1 className="hero-reveal hero-delay-2 display-type mt-6 max-w-[760px] text-[clamp(2.25rem,5.2vw,4.5rem)] leading-[.98] tracking-[-.048em]"><span className="block sm:whitespace-nowrap">Report clearly.</span><span className="mt-1 block text-[var(--accent-2)] sm:whitespace-nowrap">Respond decisively.</span></h1>
            <p className="hero-reveal hero-delay-3 mt-6 max-w-[680px] text-[15px] leading-7 text-[#b5cbc2] sm:text-base sm:leading-7">A direct, accountable channel connecting residents with Arua Central and Ayivu response teams. Early reporting helps stop blocked drains from becoming floods and unmanaged waste from becoming a public health risk.</p>
            <div className="hero-reveal hero-delay-4 mt-8 flex flex-col gap-2.5 sm:flex-row">
              <Link href="/report" className="focus-ring group flex h-10 items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-xs font-bold text-white shadow-[0_14px_32px_rgba(255,116,66,.24)] transition hover:-translate-y-0.5">Submit a public report <ArrowRight className="transition group-hover:translate-x-0.5" size={15} /></Link>
              <Link href="/track" className="focus-ring flex h-10 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/6 px-4 text-xs font-bold transition hover:bg-white/10"><MapPin size={15} /> Track by reference code</Link>
            </div>
            <div className="hero-reveal hero-delay-5 mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-medium text-[#a9c1b7]"><span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-[var(--accent-2)]" /> No account required</span><span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-[var(--accent-2)]" /> GPS-based assignment</span><span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-[var(--accent-2)]" /> Private contact details</span></div>
          </div>

          <div className="hero-image-enter relative min-h-[420px] overflow-hidden lg:min-h-[610px]">
            <Image src="/images/arua-sanitation-hero-3d.png" alt="Arua sanitation crew clearing a drainage channel beside a municipal waste collection truck" fill priority sizes="(max-width: 1024px) 100vw, 48vw" className="object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--brand)] via-[var(--brand)]/25 to-transparent lg:from-[var(--brand)] lg:via-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2 sm:left-auto sm:right-5 sm:w-[330px]">
              <div className="hero-response-card rounded-2xl border border-white/15 bg-[#102e26]/88 p-4 text-white shadow-2xl backdrop-blur-xl">
                <div className="flex items-center gap-3"><span className="relative grid h-10 w-10 place-items-center rounded-xl bg-[#daf05b] text-[#173f35]"><Truck size={18} /><span className="hero-live-dot absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#102e26] bg-[#45c884]" /></span><span className="min-w-0 flex-1"><b className="block text-xs">Drainage Unit 02 responding</b><span className="mt-1 block truncate text-[9px] text-[#a8c1b7]">River Oli corridor, estimated arrival 8 min</span></span><span className="rounded-full bg-white/8 px-2 py-1 text-[8px] font-extrabold tracking-wider text-[#daf05b]">LIVE</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b theme-line theme-surface">
        <div className="mx-auto grid max-w-[1280px] grid-cols-2 divide-x theme-line lg:grid-cols-4">
          <Proof value="76" label="cases resolved this week" note="12 above last week" />
          <Proof value="3h 18m" label="average first response" note="21% improvement" />
          <Proof value="8 / 11" label="field teams active" note="across both divisions" />
          <Proof value="82" label="city cleanliness score" note="4-point monthly gain" />
        </div>
      </section>

      <section id="services" className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <SectionHeading eyebrow="Public reporting services" title="One channel for the issues that affect daily life." text="Structured reporting helps City teams assess public risk, identify the responsible division and act against a measurable service deadline." action={<Link href="/report" className="flex items-center gap-2 text-xs font-bold text-[var(--brand-2)]">Open reporting form <ArrowRight size={14} /></Link>} />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {incidentTypes.map((item) => <Link href="/report" key={item.title} className="theme-surface group rounded-[20px] border p-5 shadow-[var(--shadow-soft)] transition hover:-translate-y-1"><span className="grid h-10 w-10 place-items-center rounded-xl text-white" style={{ backgroundColor: item.tone }}><item.icon size={18} /></span><div className="mt-5 flex items-start justify-between gap-3"><div><h3 className="text-sm font-bold">{item.title}</h3><p className="mt-2 text-[11px] leading-5 theme-muted">{item.text}</p></div><ArrowUpRight size={15} className="shrink-0 theme-muted transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></div></Link>)}
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-[1.15fr_.85fr]">
            <div className="theme-surface overflow-hidden rounded-[22px] border p-5 sm:p-6"><div className="grid gap-6 md:grid-cols-[.9fr_1.1fr] md:items-center"><div><span className="inline-flex items-center gap-2 rounded-full bg-[#e9f5ee] px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#2d7457]"><ShieldCheck size={12} /> Responsible disclosure</span><h3 className="display-type mt-4 text-2xl tracking-[-.03em]">Your report supports public service. Your personal details remain private.</h3><p className="mt-3 text-xs leading-6 theme-muted">Phone and email details are restricted to authorised response staff. Public tracking shows progress without exposing the reporter.</p></div><div className="grid grid-cols-2 gap-2">{[["GPS","Precise incident location"],["SLA","Time-bound response"],["Audit","Accountable changes"],["Code","Private case tracking"]].map(([value,label]) => <Link href={value === "Code" ? "/track" : "/report"} key={value} className="theme-surface-soft group rounded-xl p-4 transition hover:-translate-y-0.5 hover:shadow-md"><b className="text-lg text-[var(--brand-2)]">{value}</b><span className="mt-1 block text-[9px] theme-muted">{label}</span></Link>)}</div></div></div>
            <div className="rounded-[22px] bg-[#ffefe7] p-5 text-[#3f342d] dark-card-safe sm:p-6"><div className="flex items-center justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-[#df6737]"><Zap size={18} /></span><span className="text-[9px] font-bold uppercase tracking-wider text-[#ad694d]">Urgent risk</span></div><h3 className="mt-5 text-xl font-semibold">Active flooding or hazardous waste?</h3><p className="mt-3 text-xs leading-5 text-[#75645a]">Mark the case as critical. The priority engine elevates risks near hospitals, schools, markets, water sources and major roads.</p><Link href="/report" className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#a94e2d]">Create an urgent report <ArrowRight size={14} /></Link></div>
          </div>
        </div>
      </section>

      <section id="response" className="border-y theme-line bg-[var(--surface-2)] px-4 py-16 sm:px-6">
        <div className="mx-auto grid max-w-[1280px] gap-10 lg:grid-cols-[.78fr_1.22fr] lg:items-start">
          <div className="lg:sticky lg:top-24"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[var(--accent)]">A visible chain of responsibility</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] sm:text-4xl">From observation to verified resolution.</h2><p className="mt-4 max-w-md text-sm leading-6 theme-muted">Each stage has an accountable owner, timestamp and operational purpose. Residents can follow progress without calling multiple offices.</p><Link href="/track" className="mt-6 inline-flex items-center gap-2 rounded-xl border theme-line theme-surface px-4 py-3 text-xs font-bold">Track a submitted case <ArrowRight size={14} /></Link></div>
          <div className="space-y-2">
            {[
              ["01", MapPin, "Reported", "A resident submits the issue, evidence and exact map location."],
              ["02", ShieldCheck, "Verified", "The responsible division validates risk, category and jurisdiction."],
              ["03", Users, "Assigned", "A qualified available team receives the work order and SLA."],
              ["04", Truck, "In progress", "Field work begins and operational updates become visible."],
              ["05", CheckCircle2, "Resolved & closed", "Completion evidence is reviewed before final closure."],
            ].map(([number, Icon, title, text], index) => { const StepIcon = Icon as typeof MapPin; return <Link href="/track" key={String(number)} className="theme-surface group grid grid-cols-[42px_40px_1fr] items-center gap-3 rounded-2xl border p-3.5 transition hover:-translate-y-0.5 hover:border-[var(--brand-2)] hover:shadow-md sm:grid-cols-[52px_44px_1fr_auto]"><span className="font-mono text-xs font-bold theme-muted">{String(number)}</span><span className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--brand-2)] transition group-hover:scale-105"><StepIcon size={17} /></span><span><b className="block text-sm">{String(title)}</b><small className="mt-1 block text-[10px] leading-4 theme-muted">{String(text)}</small></span><span className="hidden text-[9px] font-bold uppercase tracking-wider theme-muted sm:block">{index === 0 ? "Citizen" : index < 3 ? "Council" : "Field team"}</span></Link>; })}
          </div>
        </div>
      </section>

      <section id="recycling" className="px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-[1280px] overflow-hidden rounded-[28px] bg-[var(--brand)] text-white">
          <div className="grid lg:grid-cols-[1fr_.82fr]">
            <div className="p-6 sm:p-9"><span className="inline-flex items-center gap-2 rounded-full bg-white/7 px-3 py-2 text-[9px] font-bold uppercase tracking-wider text-[#d5e5df]"><Recycle size={13} className="text-[var(--accent-2)]" /> Arua circular marketplace</span><h2 className="mt-5 max-w-xl text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Transparent material prices. Direct local opportunity.</h2><p className="mt-4 max-w-xl text-sm leading-6 text-[#adc4ba]">Collectors, households and community groups can compare verified buyer demand, publish available materials and arrange traceable pickups without unnecessary intermediaries.</p><div className="mt-6 flex flex-col gap-2 sm:flex-row"><Link href="/portal" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent-2)] px-5 py-3 text-xs font-bold text-[#173f35]">Explore marketplace <ArrowRight size={14} /></Link><Link href="/auth/register" className="inline-flex items-center justify-center rounded-xl border border-white/15 px-5 py-3 text-xs font-bold">Join as collector or recycler</Link></div></div>
            <div className="border-t border-white/10 bg-white/5 p-5 lg:border-l lg:border-t-0 sm:p-7"><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#8eafa2]">Indicative verified demand</p><div className="mt-4 space-y-2">{[["PET clear plastic","UGX 1,250","High demand"],["Mixed hard plastic","UGX 820","Pickup tomorrow"],["Sorted aluminium","UGX 4,600","140 kg wanted"]].map(([material,price,status]) => <div key={material} className="rounded-xl border border-white/10 bg-[#102f27]/60 p-3.5"><div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-white/8 text-[var(--accent-2)]"><Recycle size={15} /></span><span className="flex-1"><b className="block text-xs">{material}</b><small className="mt-1 block text-[9px] text-[#8fac9f]">{status}</small></span><b className="text-xs text-[var(--accent-2)]">{price}<small className="block text-right text-[8px] font-normal text-[#8fac9f]">per kg</small></b></div></div>)}</div></div>
          </div>
        </div>
      </section>

      <section className="border-y theme-line theme-surface px-4 py-12 sm:px-6">
        <div className="mx-auto grid max-w-[1280px] gap-6 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface-2)] text-[var(--brand-2)]"><Accessibility size={20} /></span><h2 className="display-type mt-4 text-2xl tracking-[-.03em]">Designed to include more of Arua.</h2><p className="mt-3 max-w-lg text-xs leading-6 theme-muted">The experience supports keyboard navigation, light and dark themes, larger text, reduced motion, descriptive labels and reporting without an account. Awa&apos;difo means thank you in Lugbara, and it is the spirit behind every community report.</p></div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[[Moon,"Light and dark","System aware display"],[Type,"Larger text","Saved preference"],[Accessibility,"Keyboard access","Visible focus states"],[Languages,"Local welcome","Awa'difo, thank you"]].map(([Icon,title,text]) => { const ItemIcon = Icon as typeof Moon; return <button type="button" onClick={() => setAccessibilityOpen(true)} key={String(title)} className="theme-surface-soft rounded-xl p-4 text-left transition hover:-translate-y-0.5 hover:shadow-md"><ItemIcon size={17} className="text-[var(--brand-2)]" /><b className="mt-3 block text-[11px]">{String(title)}</b><span className="mt-1 block text-[9px] leading-4 theme-muted">{String(text)}</span></button>; })}</div>
        </div>
      </section>

      <section className="px-4 py-12 sm:px-6"><div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-5 rounded-[24px] bg-[#ff7442] p-6 text-white sm:p-8 lg:flex-row lg:items-center"><div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-white/75">Public sanitation is a shared outcome</p><h2 className="mt-2 text-2xl font-semibold tracking-[-.035em] sm:text-3xl">A precise report today can prevent a larger emergency tomorrow.</h2><p className="mt-2 text-xs text-white/80">No account. No paperwork. A trackable response begins in minutes.</p></div><Link href="/report" className="focus-ring flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-xs font-bold text-[#a84220] shadow-lg">Report an issue <ArrowRight size={14} /></Link></div></section>

      <Footer />
    </main>
  );
}

function Brand() { return <Link href="/" className="focus-ring flex items-center gap-2.5 rounded-lg"><span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-[var(--accent-2)] text-[#173f35]"><Leaf className="absolute -right-1 -top-1 opacity-35" size={22} /><Waves size={22} /></span><span><b className="block text-[13px] tracking-[.02em]">ARUA SMART CITY</b><small className="block text-[8px] font-bold uppercase tracking-[.17em] theme-muted">Sanitation response</small></span></Link>; }

function NavLink({ href, children }: { href: string; children: React.ReactNode }) { return <Link href={href} className="focus-ring rounded-lg px-3 py-2.5 text-[11px] font-semibold theme-soft transition hover:bg-[var(--surface-2)] hover:text-[var(--ink)]">{children}</Link>; }

function AccessibilityPanel({ close }: { close: () => void }) {
  const { theme, setTheme, textSize, setTextSize, reducedMotion, setReducedMotion } = useTheme();
  return <div className="fixed inset-0 z-[70] bg-black/35" onMouseDown={close}><section onMouseDown={(event) => event.stopPropagation()} aria-label="Accessibility settings" className="theme-surface absolute right-3 top-3 w-[min(360px,calc(100%-24px))] rounded-2xl border p-5 shadow-2xl sm:right-6 sm:top-12"><div className="flex items-start justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[var(--accent)]">Display & access</p><h2 className="mt-1 text-lg font-bold">Accessibility settings</h2></div><button onClick={close} aria-label="Close accessibility settings" className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-2)]"><X size={15} /></button></div><div className="mt-5 space-y-5"><div><label className="text-[10px] font-bold theme-muted">Colour theme</label><div className="mt-2 grid grid-cols-3 gap-2">{[["light",Sun,"Light"],["dark",Moon,"Dark"],["system",Monitor,"System"]].map(([value,Icon,label]) => { const ChoiceIcon = Icon as typeof Sun; return <button key={String(value)} onClick={() => setTheme(value as "light"|"dark"|"system")} className={`rounded-xl border px-2 py-3 text-center text-[9px] font-bold ${theme === value ? "border-[var(--brand-2)] bg-[var(--surface-2)] text-[var(--brand-2)]" : "theme-line"}`}><ChoiceIcon className="mx-auto mb-1" size={15} />{String(label)}</button>; })}</div></div><div className="flex items-center justify-between gap-4"><span><b className="block text-xs">Larger interface text</b><small className="mt-1 block text-[9px] theme-muted">Increase type across all pages</small></span><button onClick={() => setTextSize(textSize === "large" ? "normal" : "large")} role="switch" aria-checked={textSize === "large"} className={`relative h-6 w-11 rounded-full transition ${textSize === "large" ? "bg-[var(--brand-2)]" : "bg-[var(--surface-3)]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${textSize === "large" ? "left-6" : "left-1"}`} /></button></div><div className="flex items-center justify-between gap-4"><span><b className="block text-xs">Reduce motion</b><small className="mt-1 block text-[9px] theme-muted">Minimise non-essential animation</small></span><button onClick={() => setReducedMotion(!reducedMotion)} role="switch" aria-checked={reducedMotion} className={`relative h-6 w-11 rounded-full transition ${reducedMotion ? "bg-[var(--brand-2)]" : "bg-[var(--surface-3)]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${reducedMotion ? "left-6" : "left-1"}`} /></button></div></div></section></div>;
}

function Proof({ value, label, note }: { value: string; label: string; note: string }) { return <Link href="/portal" className="group px-4 py-5 text-center transition hover:bg-[var(--surface-2)] sm:px-6"><b className="display-type text-xl tracking-[-.03em] text-[var(--brand-2)] transition group-hover:scale-105 sm:text-2xl">{value}</b><span className="mt-1 block text-[9px] font-bold uppercase tracking-[.08em] theme-soft">{label}</span><span className="mt-1 block text-[8px] theme-muted">{note}</span></Link>; }

function SectionHeading({ eyebrow, title, text, action }: { eyebrow: string; title: string; text: string; action?: React.ReactNode }) { return <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"><div className="max-w-2xl"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[var(--accent)]">{eyebrow}</p><h2 className="display-type mt-3 text-3xl tracking-[-.04em] sm:text-4xl">{title}</h2><p className="mt-3 max-w-xl text-sm leading-6 theme-muted">{text}</p></div>{action}</div>; }

function Footer() { return <footer className="bg-[#0c2821] px-4 pb-5 pt-10 text-white sm:px-6"><div className="mx-auto max-w-[1280px]"><div className="grid gap-8 border-b border-white/10 pb-9 sm:grid-cols-2 lg:grid-cols-[1.25fr_.7fr_.7fr_1fr]"><div><div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl bg-[#daf05b] text-[#173f35]"><Waves size={22} /></span><span><b className="block text-sm">Arua Smart City</b><small className="text-[9px] uppercase tracking-[.16em] text-[#89aa9c]">Waste and drainage response</small></span></div><p className="mt-4 max-w-sm text-[11px] leading-5 text-[#93afa3]">A public interest platform connecting residents, Division Councils, field teams, collectors and recyclers around a cleaner, safer and more resilient Arua City.</p><div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full border border-white/10 px-3 py-1.5 text-[8px] font-bold text-[#a9c0b7]">ARUA CENTRAL</span><span className="rounded-full border border-white/10 px-3 py-1.5 text-[8px] font-bold text-[#a9c0b7]">AYIVU DIVISION</span></div></div><FooterColumn title="Public services" links={[["Report an issue","/report"],["Track a case","/track"],["Community portal","/portal?view=pulse"],["Recycling market","/portal?view=recycling"]]} /><FooterColumn title="City operations" links={[["Staff sign in","/auth/sign-in?next=/operations"],["Operations centre","/operations"],["Create account","/auth/register"],["System status","/status"]]} /><div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#76988a]">Contact and assistance</p><div className="mt-4 space-y-3"><a href="tel:0800100066" className="flex items-center gap-3 text-[11px] text-[#c0d2ca]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/6"><Phone size={14} /></span><span><small className="block text-[8px] text-[#77998b]">Toll free response line</small>0800 100 066</span></a><a href="mailto:sanitation@aruacity.go.ug" className="flex items-center gap-3 text-[11px] text-[#c0d2ca]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/6"><Mail size={14} /></span><span><small className="block text-[8px] text-[#77998b]">Service enquiries</small>sanitation@aruacity.go.ug</span></a><a href="https://wa.me/256786553418" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-[11px] text-[#c0d2ca]"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/6"><Phone size={14} /></span><span><small className="block text-[8px] text-[#77998b]">WhatsApp support</small>+256 786 553 418</span></a></div></div></div><div className="flex flex-col gap-3 pt-5 text-[8px] text-[#6f9183] sm:flex-row sm:items-center"><span>© 2026 Arua Smart Waste and Drainage Reporting System. Public service technology for Arua City.</span><div className="flex flex-wrap gap-4 sm:ml-auto"><Link href="/privacy">Privacy and data use</Link><Link href="/accessibility">Accessibility statement</Link><Link href="/terms">Terms of service</Link></div></div></div></footer>; }

function FooterColumn({ title, links }: { title: string; links: string[][] }) { return <div><p className="text-[9px] font-bold uppercase tracking-[.16em] text-[#76988a]">{title}</p><nav aria-label={title} className="mt-4 grid gap-2">{links.map(([label,href]) => <Link key={label} href={href} className="focus-ring group flex min-h-9 items-center gap-2 rounded-lg px-1 text-[11px] text-[#a9c0b7] transition hover:bg-white/5 hover:text-white"><ArrowRight aria-hidden="true" size={11} className="text-[#587f70] transition group-hover:translate-x-0.5" />{label}</Link>)}</nav></div>; }
