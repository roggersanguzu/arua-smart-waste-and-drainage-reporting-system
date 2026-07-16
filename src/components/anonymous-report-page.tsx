"use client";

import { AlertCircle, ArrowLeft, ArrowRight, Camera, Check, Leaf, LockKeyhole, ShieldCheck, Waves } from "lucide-react";
import Link from "next/link";
import { FormEvent, useCallback, useMemo, useState } from "react";
import { ARUA_CENTER, ARUA_DIVISIONS, REPORT_TYPES } from "@/domain/arua";
import { GoogleMapPicker } from "@/components/google-map-picker";
import { ThemeToggle } from "@/components/theme-provider";

type Draft = {
  type: string; severity: "low" | "medium" | "high" | "critical"; nearbyLandmark: string;
  description: string; ward: string; reporterName: string; reporterPhone: string;
  reporterEmail: string; consent: boolean;
};
type FieldName = keyof Draft | "address" | "location" | "photo";
type Errors = Partial<Record<FieldName, string>>;

const firstWard = ARUA_DIVISIONS[0].wards[0];
const initialDraft: Draft = { type: "", severity: "medium", nearbyLandmark: "none", description: "", ward: firstWard, reporterName: "", reporterPhone: "", reporterEmail: "", consent: false };

export function AnonymousReportPage() {
  const [step, setStep] = useState(1);
  const [division, setDivision] = useState("arua-central");
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number }>({ latitude: ARUA_CENTER.latitude, longitude: ARUA_CENTER.longitude });
  const [locationSelected, setLocationSelected] = useState(false);
  const [address, setAddress] = useState("");
  const [draft, setDraft] = useState<Draft>(initialDraft);
  const [file, setFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [tracking, setTracking] = useState("");
  const wards = useMemo(() => ARUA_DIVISIONS.find((item) => item.id === division)?.wards ?? [], [division]);

  function clearError(field: FieldName) {
    setErrors((current) => { const next = { ...current }; delete next[field]; return next; });
  }

  function update<K extends keyof Draft>(field: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [field]: value }));
    clearError(field);
  }

  function errorFor(field: FieldName): string | undefined {
    if (field === "type" && !draft.type) return "Select the sanitation issue you are reporting.";
    if (field === "description" && draft.description.trim().length < 10) return "Describe the issue using at least 10 characters.";
    if (field === "ward" && !wards.includes(draft.ward as never)) return "Select a ward within the responsible division.";
    if (field === "address" && address.trim().length < 3) return "Enter a clear street, landmark, or place name.";
    if (field === "location" && !locationSelected) return "Select the incident location by tapping the map, dragging the pin, or using your current GPS.";
    if (field === "reporterName" && draft.reporterName.trim().length < 2) return "Enter your full name.";
    if (field === "reporterPhone" && !/^\+?[0-9\s-]{9,16}$/.test(draft.reporterPhone.trim())) return "Enter a valid phone number, for example 0772 000 000.";
    if (field === "reporterEmail" && draft.reporterEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.reporterEmail)) return "Enter a valid email address or leave this field empty.";
    if (field === "consent" && !draft.consent) return "Confirm the accuracy of the report before submitting.";
    if (field === "photo" && file && !file.type.startsWith("image/")) return "Choose an image file such as JPG, PNG, or WebP.";
    if (field === "photo" && file && file.size > 10 * 1024 * 1024) return "The photo must be smaller than 10 MB.";
    return undefined;
  }

  function validateField(field: FieldName) {
    const error = errorFor(field);
    if (error) setErrors((current) => ({ ...current, [field]: error })); else clearError(field);
    return !error;
  }

  function validateStep(targetStep = step) {
    const fields: FieldName[] = targetStep === 1 ? ["type", "description", "photo"] : targetStep === 2 ? ["ward", "address", "location"] : ["reporterName", "reporterPhone", "reporterEmail", "consent"];
    const nextErrors = Object.fromEntries(fields.map((field) => [field, errorFor(field)]).filter(([, error]) => Boolean(error))) as Errors;
    setErrors(nextErrors);
    const first = fields.find((field) => nextErrors[field]);
    if (first) window.setTimeout(() => document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus(), 0);
    return !first;
  }

  const changeLocation = useCallback(async (next: { latitude: number; longitude: number }) => {
    setCoordinates(next);
    setLocationSelected(true);
    setErrors((current) => { const updated = { ...current }; delete updated.location; return updated; });
    const fallback = `Pinned location: ${next.latitude.toFixed(6)}, ${next.longitude.toFixed(6)}`;
    try {
      const response = await fetch(`/api/maps/reverse-geocode?lat=${next.latitude}&lng=${next.longitude}`);
      const result = await response.json();
      setAddress(response.ok && result.data?.formatted_address ? result.data.formatted_address : fallback);
    } catch { setAddress(fallback); }
  }, []);

  function changeDivision(value: string) {
    setDivision(value);
    const divisionWards = ARUA_DIVISIONS.find((item) => item.id === value)?.wards ?? [];
    setDraft((current) => ({ ...current, ward: divisionWards[0] ?? "" }));
    clearError("ward");
  }

  function choosePhoto(next: File | null) {
    setFile(next);
    const error = next && !next.type.startsWith("image/") ? "Choose an image file such as JPG, PNG, or WebP." : next && next.size > 10 * 1024 * 1024 ? "The photo must be smaller than 10 MB." : undefined;
    if (error) setErrors((current) => ({ ...current, photo: error })); else clearError("photo");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!validateStep()) return;
    if (step < 3) {
      setStep(step + 1); setErrors({}); window.scrollTo({ top: 0, behavior: "smooth" }); return;
    }
    setStatus("loading");
    try {
      const media: { url: string; publicId: string; resourceType: "image" }[] = [];
      if (file) {
        const sign = await fetch("/api/uploads/signature", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
        const signed = await sign.json();
        if (!sign.ok) throw new Error(`${signed.error}. You can submit without a photo while photo storage is being configured.`);
        const upload = new FormData();
        upload.append("file", file); upload.append("api_key", signed.data.apiKey); upload.append("timestamp", String(signed.data.timestamp)); upload.append("signature", signed.data.signature); upload.append("folder", signed.data.folder); upload.append("public_id", signed.data.publicId);
        const response = await fetch(`https://api.cloudinary.com/v1_1/${signed.data.cloudName}/image/upload`, { method: "POST", body: upload });
        const cloud = await response.json();
        if (!response.ok) throw new Error(cloud.error?.message || "Photo upload failed");
        media.push({ url: cloud.secure_url, publicId: cloud.public_id, resourceType: "image" });
      }
      const payload = { reporterName: draft.reporterName.trim(), reporterPhone: draft.reporterPhone.trim(), reporterEmail: draft.reporterEmail.trim(), type: draft.type, severity: draft.severity, description: draft.description.trim(), divisionId: division, ward: draft.ward, address: address.trim(), latitude: coordinates.latitude, longitude: coordinates.longitude, nearbyLandmark: draft.nearbyLandmark, consentToContact: draft.consent, media };
      const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The report could not be submitted");
      setTracking(result.data.trackingCode); setStatus("success"); window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setStatus("error"); setMessage(error instanceof Error ? error.message : "The report could not be submitted");
    }
  }

  const issueLabel = REPORT_TYPES.find((item) => item.value === draft.type)?.label || "Not selected";
  const fieldClass = (field: FieldName, extra = "") => `input-style ${errors[field] ? "!border-[#d45536] !bg-[#fff8f5] !shadow-[0_0_0_3px_rgba(212,85,54,.10)]" : ""} ${extra}`;

  return <main className="theme-page min-h-screen"><header className="border-b border-[#dce5e0] bg-white"><div className="mx-auto flex h-[74px] max-w-[1080px] items-center justify-between px-5"><Link href="/" className="flex items-center gap-3"><span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl bg-[#e4f15d] text-[#173f35]"><Leaf className="absolute -right-1 -top-1 opacity-40" size={22}/><Waves size={23}/></span><span><b className="block text-sm text-[#173f35]">ARUA SMART CITY</b><small className="text-[9px] uppercase tracking-[.18em] text-[#82948c]">Public issue reporting</small></span></Link><div className="flex items-center gap-2"><ThemeToggle/><Link href="/" className="hidden items-center gap-2 text-xs font-bold text-[#5b7368] sm:flex"><ArrowLeft size={15}/> Back home</Link></div></div></header>
    <div className="mx-auto max-w-[1080px] px-5 py-9 sm:py-12">{status === "success" ? <Success tracking={tracking}/> : <div className="grid gap-7 lg:grid-cols-[1fr_280px]"><section className="rounded-[26px] border border-[#dce5e0] bg-white p-5 shadow-[0_12px_45px_rgba(27,65,51,.055)] sm:p-8"><div className="flex flex-col justify-between gap-5 border-b border-[#eaf0ec] pb-6 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#e16f3f]">No account required</p><h1 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#173f35]">Report a sanitation issue</h1><p className="mt-2 text-xs leading-5 text-[#788a81]">Accurate details help the right Division Council respond faster.</p></div><span aria-live="polite" className="shrink-0 rounded-full bg-[#edf6f1] px-3 py-2 text-[10px] font-bold text-[#34775c]">STEP {step} OF 3</span></div><div aria-label={`Step ${step} of 3`} className="my-6 flex gap-2">{[1, 2, 3].map((item) => <span key={item} className={`h-1.5 flex-1 rounded-full ${item <= step ? "bg-[#2f7b5c]" : "bg-[#e4eae7]"}`}/>)}</div>
      {Object.keys(errors).length > 0 && <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-[#efc8bb] bg-[#fff4ef] p-4 text-[#9d452c]"><AlertCircle className="mt-0.5 shrink-0" size={17}/><div><b className="text-[10px]">Please check the highlighted details</b><p className="mt-1 text-[9px] leading-4">Correct {Object.keys(errors).length} {Object.keys(errors).length === 1 ? "field" : "fields"} before continuing.</p></div></div>}
      <form onSubmit={submit} noValidate>{step === 1 && <div className="grid gap-5 animate-enter"><div className="grid gap-5 sm:grid-cols-2"><Field label="What is the issue?" error={errors.type}><select data-field="type" value={draft.type} onChange={(event) => update("type", event.target.value)} onBlur={() => validateField("type")} aria-invalid={Boolean(errors.type)} className={fieldClass("type")}><option value="">Select issue type</option>{REPORT_TYPES.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}</select></Field><Field label="How serious is it?"><select value={draft.severity} onChange={(event) => update("severity", event.target.value as Draft["severity"])} className="input-style"><option value="low">Low, can be scheduled</option><option value="medium">Medium, needs attention</option><option value="high">High, public risk</option><option value="critical">Critical, active danger</option></select></Field></div><Field label="Nearby public facility"><select value={draft.nearbyLandmark} onChange={(event) => update("nearbyLandmark", event.target.value)} className="input-style"><option value="none">None or not sure</option><option value="school">School</option><option value="hospital">Hospital or health facility</option><option value="market">Market</option><option value="major_road">Major road</option><option value="water_source">Water source</option></select></Field><Field label="Describe what you can see" hint="At least 10 characters" error={errors.description}><textarea data-field="description" value={draft.description} onChange={(event) => update("description", event.target.value)} onBlur={() => validateField("description")} aria-invalid={Boolean(errors.description)} rows={5} className={fieldClass("description", "resize-none")} placeholder="What is blocked, overflowing, dumped, flooded or damaged? Include visible risks."/></Field><label className={`flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed bg-[#f7faf8] p-4 ${errors.photo ? "border-[#d45536]" : "border-[#b9ccc3]"}`}><span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-[#39765d] shadow-sm"><Camera size={20}/></span><span className="flex-1"><b className="block text-xs text-[#365548]">{file?.name || "Add a photo, optional"}</b><span className="mt-1 block text-[10px] text-[#89968f]">JPG, PNG or WebP, up to 10 MB</span>{errors.photo && <span className="mt-1 block text-[9px] text-[#b84e30]">{errors.photo}</span>}</span><span className="rounded-lg border border-[#dfe7e3] bg-white px-3 py-2 text-[10px] font-bold text-[#426656]">Browse</span><input data-field="photo" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => choosePhoto(event.target.files?.[0] ?? null)}/></label></div>}
      {step === 2 && <div className="grid gap-5 animate-enter"><div className="grid gap-5 sm:grid-cols-2"><Field label="Responsible division"><select value={division} onChange={(event) => changeDivision(event.target.value)} className="input-style"><option value="arua-central">Arua Central Division</option><option value="ayivu">Ayivu Division</option></select></Field><Field label="Ward" error={errors.ward}><select data-field="ward" value={draft.ward} onChange={(event) => update("ward", event.target.value)} onBlur={() => validateField("ward")} aria-invalid={Boolean(errors.ward)} className={fieldClass("ward")}>{wards.map((ward) => <option key={ward}>{ward}</option>)}</select></Field></div><Field label="Exact place or landmark" error={errors.address}><input data-field="address" value={address} onChange={(event) => { setAddress(event.target.value); clearError("address"); }} onBlur={() => validateField("address")} aria-invalid={Boolean(errors.address)} className={fieldClass("address")} placeholder="Pin the map or type a nearby landmark"/></Field><div data-field="location" tabIndex={-1} className={errors.location ? "rounded-2xl ring-2 ring-[#d45536] ring-offset-2" : ""}><GoogleMapPicker value={coordinates} onChange={changeLocation}/></div>{errors.location && <p className="-mt-3 flex items-center gap-2 text-[10px] font-semibold text-[#b84e30]"><AlertCircle size={13}/>{errors.location}</p>}<div className={`rounded-xl px-4 py-3 text-[10px] leading-5 ${locationSelected ? "bg-[#edf7f1] text-[#326d54]" : "bg-[#fff8e9] text-[#7e6832]"}`}><b>{locationSelected ? "Location selected:" : "Location required:"}</b> {locationSelected ? "The selected Google Maps pin will be submitted with this report." : "Tap the map, drag the marker, or use GPS. Any valid location can be selected."}</div></div>}
      {step === 3 && <div className="grid gap-5 animate-enter"><div className="rounded-2xl bg-[#edf6f1] p-5"><div className="flex gap-3"><ShieldCheck className="shrink-0 text-[#337b5c]" size={20}/><div><b className="text-xs text-[#315b4b]">Your contact details are not shown publicly.</b><p className="mt-1 text-[10px] leading-5 text-[#6f857b]">The City response team may use them to verify the place, request clarification, or confirm resolution.</p></div></div></div><div className="grid gap-5 sm:grid-cols-2"><Field label="Your name" error={errors.reporterName}><input data-field="reporterName" value={draft.reporterName} onChange={(event) => update("reporterName", event.target.value)} onBlur={() => validateField("reporterName")} aria-invalid={Boolean(errors.reporterName)} className={fieldClass("reporterName")} placeholder="Grace Drasiku" autoComplete="name"/></Field><Field label="Phone number" error={errors.reporterPhone}><input data-field="reporterPhone" value={draft.reporterPhone} onChange={(event) => update("reporterPhone", event.target.value)} onBlur={() => validateField("reporterPhone")} aria-invalid={Boolean(errors.reporterPhone)} className={fieldClass("reporterPhone")} placeholder="0772 000 000" inputMode="tel" autoComplete="tel"/></Field></div><Field label="Email address, optional" error={errors.reporterEmail}><input data-field="reporterEmail" value={draft.reporterEmail} onChange={(event) => update("reporterEmail", event.target.value)} onBlur={() => validateField("reporterEmail")} aria-invalid={Boolean(errors.reporterEmail)} type="email" className={fieldClass("reporterEmail")} placeholder="grace.drasiku@example.com" autoComplete="email"/></Field><section className="rounded-2xl border border-[#dce6e1] p-4"><div className="flex items-center justify-between"><div><p className="text-[9px] font-bold uppercase tracking-[.14em] text-[#d36539]">Final review</p><h2 className="mt-1 text-xs font-bold text-[#315448]">Please check the report details</h2></div><button type="button" onClick={() => setStep(1)} className="rounded-lg bg-[#edf5f1] px-3 py-2 text-[8px] font-bold text-[#34745a]">Edit details</button></div><div className="mt-4 grid gap-3 text-[9px] sm:grid-cols-2"><Review label="Issue" value={`${issueLabel}, ${draft.severity} priority`}/><Review label="Responsible council" value={division === "ayivu" ? "Ayivu Division" : "Arua Central Division"}/><Review label="Ward and place" value={`${draft.ward}, ${address}`}/><Review label="Pinned coordinates" value={`${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}`}/></div><div className="mt-3 rounded-xl bg-[#f5f8f6] p-3"><small className="text-[7px] font-bold uppercase tracking-wider text-[#82948c]">Description</small><p className="mt-1 text-[9px] leading-4 text-[#4e685d]">{draft.description}</p></div></section><label className={`flex items-start gap-3 rounded-xl border p-4 text-[10px] leading-5 ${errors.consent ? "border-[#d45536] bg-[#fff8f5] text-[#9d452c]" : "border-[#e0e8e4] text-[#667d72]"}`}><input data-field="consent" type="checkbox" checked={draft.consent} onChange={(event) => update("consent", event.target.checked)} onBlur={() => validateField("consent")} aria-invalid={Boolean(errors.consent)} className="mt-1 accent-[#2f7b5c]"/><span>I confirm that this report is accurate to the best of my knowledge and consent to being contacted about this case.{errors.consent && <span className="mt-1 block font-semibold text-[#b84e30]">{errors.consent}</span>}</span></label></div>}
      {message && <p role="alert" className="mt-5 rounded-xl bg-[#fff0e9] px-4 py-3 text-xs text-[#a94d2e]">{message}</p>}<div className="mt-7 flex items-center justify-between border-t border-[#edf0ee] pt-5"><button type="button" onClick={() => step === 1 ? history.back() : (setStep(step - 1), setErrors({}), setMessage(""))} className="flex h-10 items-center gap-2 px-2 text-xs font-bold text-[#687e74]"><ArrowLeft size={15}/>{step === 1 ? "Cancel" : "Back"}</button><button disabled={status === "loading"} className="flex h-10 items-center gap-2 rounded-xl bg-[#ff7745] px-4 text-xs font-bold text-white shadow-[0_8px_20px_rgba(255,119,69,.18)] disabled:opacity-60">{status === "loading" ? "Submitting securely" : step === 3 ? "Submit report" : "Continue"}<ArrowRight size={15}/></button></div></form></section>
      <aside className="space-y-4"><div className="rounded-[22px] bg-[#173f35] p-5 text-white"><span className="grid h-10 w-10 place-items-center rounded-xl bg-[#e4f15d] text-[#173f35]"><LockKeyhole size={18}/></span><h2 className="mt-5 text-sm font-bold">Private by design</h2><p className="mt-2 text-[10px] leading-5 text-[#a8c0b6]">Your public tracking result excludes your phone and email. Operational access is role protected and audited.</p></div><div className="rounded-[22px] border border-[#dce5e0] bg-white p-5"><b className="text-xs text-[#315448]">What happens next?</b>{[["1", "Verification"], ["2", "Team assignment"], ["3", "Field response"], ["4", "Resolution and closure"]].map(([number, label]) => <div key={number} className="mt-4 flex items-center gap-3 text-[10px] text-[#71847a]"><span className="grid h-6 w-6 place-items-center rounded-full bg-[#e9f4ee] font-bold text-[#34775b]">{number}</span>{label}</div>)}</div><Link href="/track" className="flex items-center justify-between rounded-[18px] border border-[#dce5e0] bg-white p-4 text-xs font-bold text-[#315448]">Already reported? Track it <ArrowRight size={14}/></Link></aside></div>}</div>
  </main>;
}

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-2 flex items-center justify-between text-xs font-bold text-[#3b584d]"><span>{label}</span>{hint && <small className="font-normal text-[#95a29c]">{hint}</small>}</span>{children}{error && <span className="mt-1.5 flex items-center gap-1.5 text-[9px] font-semibold text-[#b84e30]"><AlertCircle size={12}/>{error}</span>}</label>;
}
function Review({ label, value }: { label: string; value: string }) { return <div><small className="text-[7px] font-bold uppercase tracking-wider text-[#82948c]">{label}</small><b className="mt-1 block text-[9px] text-[#315448]">{value}</b></div>; }
function Success({ tracking }: { tracking: string }) { return <section className="mx-auto max-w-[680px] rounded-[28px] border border-[#dce5e0] bg-white p-7 text-center shadow-[0_16px_55px_rgba(26,64,50,.07)] sm:p-12"><span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e4f4ea] text-[#2d855e]"><Check size={36}/></span><p className="mt-7 text-[10px] font-bold uppercase tracking-[.18em] text-[#e06e3e]">Report received</p><h1 className="display-type mt-3 text-3xl tracking-[-.04em] text-[#173f35]">Awa&apos;difo. Thank you for looking out for Arua.</h1><p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[#778880]">Your report is ready for City verification. Save or photograph this code. It is the key to following every response stage.</p><div className="mx-auto mt-7 max-w-sm rounded-2xl border border-dashed border-[#9bbcac] bg-[#f2f9f5] p-5"><span className="text-[9px] font-bold uppercase tracking-widest text-[#799087]">Private tracking code</span><b className="mt-2 block font-mono text-2xl text-[#1f6047]">{tracking}</b></div><div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row"><Link href={`/track?code=${tracking}`} className="flex h-10 items-center justify-center rounded-xl bg-[#173f35] px-4 text-xs font-bold text-white">Track this report</Link><Link href="/" className="flex h-10 items-center justify-center rounded-xl border border-[#dce5e0] px-4 text-xs font-bold text-[#436458]">Return home</Link></div></section>; }
