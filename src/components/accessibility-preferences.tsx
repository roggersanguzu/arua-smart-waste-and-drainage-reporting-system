"use client";

import { Check, Moon, Move, Sun, Type } from "lucide-react";
import { useTheme } from "@/components/theme-provider";

export function AccessibilityPreferences() {
  const { theme, textSize, reducedMotion, setTheme, setTextSize, setReducedMotion } = useTheme();
  return <section aria-labelledby="display-preferences" className="mt-7 rounded-[18px] border theme-line bg-[var(--surface-2)] p-4 sm:p-5">
    <div><p className="text-[8px] font-bold uppercase tracking-[.16em] text-[var(--accent)]">Apply immediately</p><h2 id="display-preferences" className="mt-2 text-sm font-bold">Your accessibility preferences</h2><p className="mt-1 text-[9px] leading-5 theme-muted">Preferences are stored only on this device and apply across the entire platform.</p></div>
    <div className="mt-4 grid gap-2 sm:grid-cols-3">
      <fieldset className="rounded-xl bg-[var(--surface)] p-3"><legend className="px-1 text-[8px] font-bold theme-soft">Colour theme</legend><div className="mt-2 grid grid-cols-3 gap-1">{([['light',Sun],['dark',Moon],['system',Move]] as const).map(([value,Icon])=><button type="button" aria-pressed={theme===value} onClick={()=>setTheme(value)} key={value} className={`grid min-h-12 place-items-center rounded-lg text-[7px] font-bold capitalize ${theme===value?'bg-[var(--brand)] text-white':'bg-[var(--surface-2)]'}`}><Icon size={13}/>{value}</button>)}</div></fieldset>
      <fieldset className="rounded-xl bg-[var(--surface)] p-3"><legend className="px-1 text-[8px] font-bold theme-soft">Text size</legend><div className="mt-2 grid grid-cols-2 gap-1">{(['normal','large'] as const).map(value=><button type="button" aria-pressed={textSize===value} onClick={()=>setTextSize(value)} key={value} className={`flex min-h-12 items-center justify-center gap-1.5 rounded-lg text-[7px] font-bold capitalize ${textSize===value?'bg-[var(--brand)] text-white':'bg-[var(--surface-2)]'}`}><Type size={value==='large'?16:12}/>{value}</button>)}</div></fieldset>
      <fieldset className="rounded-xl bg-[var(--surface)] p-3"><legend className="px-1 text-[8px] font-bold theme-soft">Motion</legend><button type="button" role="switch" aria-checked={reducedMotion} onClick={()=>setReducedMotion(!reducedMotion)} className={`mt-2 flex min-h-12 w-full items-center gap-2 rounded-lg px-3 text-left text-[7px] font-bold ${reducedMotion?'bg-[var(--brand)] text-white':'bg-[var(--surface-2)]'}`}><span className={`grid h-6 w-6 place-items-center rounded-md ${reducedMotion?'bg-white/15':'bg-[var(--surface)]'}`}>{reducedMotion?<Check size={13}/>:<Move size={13}/>}</span><span>{reducedMotion?'Reduced motion on':'Use reduced motion'}</span></button></fieldset>
    </div>
    <p aria-live="polite" className="sr-only">Current settings: {theme} theme, {textSize} text, reduced motion {reducedMotion?'enabled':'disabled'}.</p>
  </section>;
}
