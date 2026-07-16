import Link from "next/link";
import { ArrowLeft, Leaf, Waves } from "lucide-react";
import { ThemeToggle } from "@/components/theme-provider";

export function PublicInformationPage({ eyebrow, title, intro, sections, children }: { eyebrow: string; title: string; intro: string; sections: { title: string; text: string }[]; children?: React.ReactNode }) {
  return <main className="theme-page min-h-screen px-4 py-5 sm:px-6 sm:py-8">
    <header className="mx-auto flex max-w-4xl items-center gap-3">
      <Link href="/" className="focus-ring flex items-center gap-2 rounded-xl"><span className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-[var(--accent-2)] text-[#173f35]"><Leaf className="absolute -right-1 -top-1 opacity-30" size={20}/><Waves size={19}/></span><b className="hidden text-xs sm:block">Arua Smart City</b></Link>
      <div className="ml-auto flex items-center gap-2"><ThemeToggle/><Link href="/" className="flex h-9 items-center gap-2 rounded-xl border theme-line theme-surface px-3 text-[10px] font-bold"><ArrowLeft size={13}/> Back home</Link></div>
    </header>
    <article className="theme-surface mx-auto mt-6 max-w-4xl rounded-[26px] border p-5 shadow-[var(--shadow-soft)] sm:p-9">
      <p className="text-[9px] font-bold uppercase tracking-[.18em] text-[var(--accent)]">{eyebrow}</p>
      <h1 className="display-type mt-3 text-3xl tracking-[-.04em] sm:text-4xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 theme-soft">{intro}</p>
      {children}
      <div className="mt-8 grid gap-3">{sections.map((section) => <section key={section.title} className="theme-surface-soft rounded-2xl p-5"><h2 className="text-sm font-bold">{section.title}</h2><p className="mt-2 text-xs leading-6 theme-muted">{section.text}</p></section>)}</div>
      <p className="mt-7 text-[10px] theme-muted">Last reviewed 16 July 2026. For questions, email sanitation@aruacity.go.ug.</p>
    </article>
  </main>;
}
