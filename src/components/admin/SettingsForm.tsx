"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import type { Settings } from "@/lib/content/defaults";
import { useAdmin } from "./AdminProvider";
import { ImageUpload } from "./ImageUpload";

export function SettingsForm({ initial, email }: { initial: Settings; email: { configured: boolean; recipient: string } }) {
  const router = useRouter();
  const { api, toast } = useAdmin();
  const [s, setS] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((p) => ({ ...p, [k]: v }));
  const txt = (k: keyof Settings, label: string, opts: { area?: boolean; help?: string; type?: string } = {}) => (
    <div className={opts.area ? "lg:col-span-2" : ""}>
      <label htmlFor={k} className="field-label">{label}</label>
      {opts.area
        ? <textarea id={k} rows={3} className="field" value={String(s[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} />
        : <input id={k} type={opts.type ?? "text"} className="field" value={String(s[k] ?? "")} onChange={(e) => set(k, e.target.value as never)} />}
      {errors[k] ? <p className="field-error">{errors[k]}</p> : opts.help && <p className="mt-1 text-xs">{opts.help}</p>}
    </div>
  );

  const save = async () => {
    setBusy(true);
    setErrors({});
    const res = await api("PUT", "/api/admin/settings", { ...s, socialLinks: s.socialLinks.filter((l) => l.label || l.url) });
    setBusy(false);
    if (!res.ok) { setErrors(res.fields ?? {}); return toast("error", res.error); }
    toast("success", "Settings saved. The website is updated.");
    router.refresh();
  };

  const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <section className="rounded-2xl bg-white p-5 shadow-(--shadow-card) sm:p-6"><h2 className="mb-4 text-lg font-bold">{title}</h2><div className="grid gap-5 lg:grid-cols-2">{children}</div></section>
  );

  return (
    <div className="space-y-6 pb-24">
      {Card({ title: "Business details", children: <>
        {txt("businessName", "Business name")}
        {txt("tagline", "Tagline")}
        {txt("phone", "Phone", { type: "tel" })}
        {txt("email", "Public email", { type: "email" })}
        {txt("businessHours", "Business hours", { area: true, help: "Leave empty until official hours are confirmed. Shown in the footer when set." })}
      </> })}
      {Card({ title: "Branding", children: <>
        <ImageUpload label="Logo (light backgrounds)" folder="misc" value={s.logo} onChange={(v) => set("logo", v)} help="Leave empty or keep /logo/logo.svg to use the built-in logo." />
        <ImageUpload label="Logo (dark backgrounds)" folder="misc" value={s.logoDark} onChange={(v) => set("logoDark", v)} />
        <ImageUpload label="Favicon (square PNG)" folder="misc" value={s.favicon} onChange={(v) => set("favicon", v)} />
        <ImageUpload label="Default social sharing image (1200×630)" folder="misc" value={s.ogImage} onChange={(v) => set("ogImage", v)} />
      </> })}
      {Card({ title: "SEO defaults", children: <>
        {txt("seoTitle", "Default SEO title")}
        {txt("seoDescription", "Default meta description", { area: true })}
      </> })}
      {Card({ title: "Footer", children: <>{txt("footerText", "Footer introduction", { area: true })}</> })}
      <section className="rounded-2xl bg-white p-5 shadow-(--shadow-card) sm:p-6">
        <h2 className="mb-1 text-lg font-bold">Social media links</h2>
        <p className="mb-4 text-sm">Only add accounts the business actually owns.</p>
        <div className="space-y-3">
          {s.socialLinks.map((l, i) => (
            <div key={i} className="flex flex-col gap-2 sm:flex-row">
              <input aria-label="Label" className="field sm:w-48" placeholder="Facebook" value={l.label} onChange={(e) => set("socialLinks", s.socialLinks.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
              <input aria-label="URL" className="field" placeholder="https://" value={l.url} onChange={(e) => set("socialLinks", s.socialLinks.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} />
              <button type="button" aria-label="Remove link" className="btn min-h-11 px-3 text-red-600 hover:bg-red-50" onClick={() => set("socialLinks", s.socialLinks.filter((_, j) => j !== i))}><Trash2 className="size-4" /></button>
            </div>
          ))}
          {Object.entries(errors).filter(([k]) => k.startsWith("socialLinks")).map(([k, m]) => <p key={k} className="field-error">{m}</p>)}
          <button type="button" className="btn-outline min-h-10 px-4 text-sm" onClick={() => set("socialLinks", [...s.socialLinks, { label: "", url: "" }])} disabled={s.socialLinks.length >= 8}><Plus className="size-4" />Add link</button>
        </div>
      </section>
      <section className="rounded-2xl bg-white p-5 shadow-(--shadow-card) sm:p-6">
        <h2 className="mb-4 text-lg font-bold">Booking</h2>
        <label className="flex items-center gap-2 text-[15px] font-semibold text-charcoal"><input type="checkbox" className="size-5 accent-aqua-dark" checked={s.bookingEnabled} onChange={(e) => set("bookingEnabled", e.target.checked)} />Online booking enabled</label>
        <p className="mt-1 text-sm">When off, visitors are directed to the service request form. Per-service availability and licensing are managed under Services.</p>
        <div className="mt-4">{txt("bookingNotice", "Message shown when booking is unavailable", { area: true })}</div>
      </section>
      <section className="rounded-2xl bg-white p-5 text-sm shadow-(--shadow-card) sm:p-6">
        <h2 className="mb-2 text-lg font-bold">Email notifications</h2>
        <p>Status: <strong>{email.configured ? "Configured" : "Not configured"}</strong>{email.recipient && <> · notifications go to <strong>{email.recipient}</strong></>}</p>
        <p className="mt-1">SMTP settings are managed through environment variables for security (see README).</p>
      </section>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-mist bg-white/95 backdrop-blur lg:left-64">
        <div className="mx-auto flex max-w-7xl justify-end px-4 py-3 sm:px-6 lg:px-10">
          <button type="button" onClick={save} disabled={busy} className="btn-primary min-h-10 px-5 text-sm"><Save className="size-4" />{busy ? "Saving..." : "Save settings"}</button>
        </div>
      </div>
    </div>
  );
}
