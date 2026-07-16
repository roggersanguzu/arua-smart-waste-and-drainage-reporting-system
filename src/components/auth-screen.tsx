"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Leaf, LockKeyhole, Mail, Phone, ShieldCheck, UserRound, Waves } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-provider";
import { ARUA_DIVISIONS } from "@/domain/arua";

export function AuthScreen({ mode, nextPath = "" }: { mode: "login" | "register"; nextPath?: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [division, setDivision] = useState("arua-central");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");
  const intendedPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "";
  const wards = useMemo(() => ARUA_DIVISIONS.find((item) => item.id === division)?.wards ?? [], [division]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setStatus("loading"); setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const body = mode === "login" ? { email: data.email, password: data.password } : { ...data, divisionId: division };
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const payload = await response.json(); if (!response.ok) throw new Error(payload.error || "Unable to continue");
      const role = payload.data.role;
      const operationsUser = ["field_officer", "division_admin", "city_admin", "super_admin"].includes(role);
      const fallback = operationsUser ? "/operations" : "/workspace";
      const destination = intendedPath === "/operations" && !operationsUser ? fallback : intendedPath || fallback;
      router.push(destination); router.refresh();
    } catch (error) { setStatus("error"); setMessage(error instanceof Error ? error.message : "Unable to continue"); }
  }

  return <main className="theme-page grid min-h-screen lg:grid-cols-[.92fr_1.08fr]">
    <section className="relative hidden overflow-hidden bg-[#173f35] p-12 text-white soft-grid lg:flex lg:flex-col">
      <div className="flex items-center gap-3"><span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-xl bg-[#e5f35e] text-[#173f35]"><Leaf className="absolute -right-1 -top-1 opacity-40" size={24} /><Waves size={25} /></span><span><b className="block text-base">ARUA SMART CITY</b><span className="text-[10px] uppercase tracking-[.2em] text-[#9eb9ae]">Clean, green, connected</span></span></div>
      <div className="my-auto max-w-lg"><span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-[11px] font-bold text-[#d5e5df]"><ShieldCheck size={14} className="text-[#e5f35e]" /> Trusted civic reporting</span><h1 className="display-type mt-7 text-5xl leading-[1.08] tracking-[-.05em]">A healthier Arua begins with people who care.</h1><p className="mt-6 max-w-md text-sm leading-7 text-[#abc1b8]">Report sanitation concerns, follow every response, trade recyclables fairly, and see the difference your neighbourhood is making.</p><div className="mt-10 grid grid-cols-3 gap-3">{[["384K+", "city residents"], ["2", "city divisions"], ["24/7", "report tracking"]].map(([value, label]) => <div key={label} className="rounded-2xl border border-white/10 bg-white/5 p-4"><b className="text-xl text-[#e5f35e]">{value}</b><span className="mt-1 block text-[10px] text-[#97b1a7]">{label}</span></div>)}</div></div>
      <p className="text-[10px] text-[#76998b]">Arua City sanitation operations. Secure citizen portal.</p>
    </section>
    <section className="flex items-center justify-center px-5 py-10 sm:px-10"><div className="w-full max-w-[520px]">
      <div className="mb-9 flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-[#60766d]"><ArrowLeft size={15} /> Back to city overview</Link><ThemeToggle/></div>
      <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#e16f3f]">{mode === "login" ? "Welcome back" : "Join your community"}</p><h2 className="display-type mt-3 text-3xl tracking-[-.035em] text-[#173f35]">{mode === "login" ? "Sign in to Arua Smart City" : "Create your citizen account"}</h2><p className="mt-3 text-sm leading-6 text-[#798a82]">{mode === "login" ? "Access your reports, assignments, marketplace activity, and impact." : "One secure account for reporting, recycling, rewards, and updates."}</p>
      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === "register" && <><Input icon={UserRound} name="name" label="Full name" placeholder="Amina Draku" /><div className="grid gap-4 sm:grid-cols-2"><Input icon={Phone} name="phone" label="Phone number" placeholder="0772 000 000" /><label><span className="mb-2 block text-xs font-bold text-[#3b584d]">Account type</span><select name="accountType" className="input-style"><option value="citizen">Citizen / household</option><option value="collector">Waste collector</option><option value="recycler">Recycling company</option></select></label></div><div className="grid gap-4 sm:grid-cols-2"><label><span className="mb-2 block text-xs font-bold text-[#3b584d]">Division</span><select value={division} onChange={(event) => setDivision(event.target.value)} className="input-style"><option value="arua-central">Arua Central</option><option value="ayivu">Ayivu</option></select></label><label><span className="mb-2 block text-xs font-bold text-[#3b584d]">Ward</span><select name="ward" className="input-style">{wards.map((ward) => <option key={ward}>{ward}</option>)}</select></label></div></>}
        <Input icon={Mail} name="email" type="email" label="Email address" placeholder="amina.draku@example.com" />
        <label className="block"><span className="mb-2 block text-xs font-bold text-[#3b584d]">Password</span><span className="relative block"><LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca097]" size={17} /><input name="password" type={showPassword ? "text" : "password"} required minLength={mode === "register" ? 10 : 8} className="input-style !pl-11 !pr-11" placeholder={mode === "register" ? "At least 10 characters" : "Enter your password"} /><button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#81938b]" aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        {mode === "register" && <label className="flex items-start gap-3 rounded-xl bg-[#edf6f1] p-3 text-[11px] leading-5 text-[#557367]"><CheckCircle2 className="mt-0.5 shrink-0 text-[#378263]" size={15} /><span>I agree to responsible use of the platform and consent to being contacted about reports or pickup requests.</span></label>}
        {message && <p className="rounded-xl bg-[#fff0ea] px-4 py-3 text-xs text-[#a84c2e]">{message}</p>}
        <button disabled={status === "loading"} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#ff7745] text-xs font-bold text-white shadow-[0_10px_28px_rgba(255,119,69,.2)] disabled:opacity-60">{status === "loading" ? "Please wait" : mode === "login" ? "Sign in securely" : "Create my account"}<ArrowRight size={15} /></button>
      </form>
      <p className="mt-7 text-center text-xs text-[#7c8b84]">{mode === "login" ? "New to the platform?" : "Already have an account?"} <Link className="font-bold text-[#286c52]" href={mode === "login" ? "/auth/register" : "/auth/sign-in"}>{mode === "login" ? "Create an account" : "Sign in"}</Link></p>
      {mode === "login" && <p className="mt-3 text-center text-[11px] text-[#9aa59f]">{intendedPath === "/operations" ? "Sign in with an authorised staff account to continue to City operations." : "Staff accounts are issued by an authorised City administrator."}</p>}
    </div></section>
  </main>;
}

function Input({ icon: Icon, name, label, placeholder, type = "text" }: { icon: typeof Mail; name: string; label: string; placeholder: string; type?: string }) { return <label className="block"><span className="mb-2 block text-xs font-bold text-[#3b584d]">{label}</span><span className="relative block"><Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8ca097]" size={17} /><input name={name} type={type} required className="input-style !pl-11" placeholder={placeholder} /></span></label>; }
