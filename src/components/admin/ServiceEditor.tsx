"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Plus, Save, Trash2 } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { ImageUpload } from "./ImageUpload";

export type AdminService = {
  _id: string; title: string; slug: string; shortDescription: string; detailedDescription: string; highlights: string[]; image: string; imageAlt: string;
  order: number; ctaLabel: string; active: boolean; licensingStatus: "not_required" | "pending" | "licensed"; bookingEnabled: boolean;
};
const blank: Omit<AdminService, "_id"> = { title: "", slug: "", shortDescription: "", detailedDescription: "", highlights: [], image: "", imageAlt: "", order: 10, ctaLabel: "Request a Quote", active: true, licensingStatus: "not_required", bookingEnabled: true };
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function ServiceEditor({ service }: { service?: AdminService }) {
  const router = useRouter();
  const { api, toast, confirm } = useAdmin();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [f, setF] = useState<Omit<AdminService, "_id">>(service ? { ...blank, ...service } : blank);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));

  const save = async () => {
    setBusy(true);
    setErrors({});
    const res = service ? await api("PATCH", `/api/admin/services/${service._id}`, f) : await api("POST", "/api/admin/services", f);
    setBusy(false);
    if (!res.ok) { setErrors(res.fields ?? {}); return toast("error", res.error); }
    toast("success", service ? "Service saved. The website is updated." : "Service created.");
    if (!service) { setF(blank); setOpen(false); }
    router.refresh();
  };
  const remove = async () => {
    if (!service || !(await confirm({ title: "Delete service?", message: `Delete "${service.title}"? Existing bookings keep their record. Consider marking it inactive instead.`, confirmLabel: "Delete", danger: true }))) return;
    const res = await api("DELETE", `/api/admin/services/${service._id}`);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Service deleted.");
    router.refresh();
  };

  if (!service && !open) return <button type="button" onClick={() => setOpen(true)} className="btn-dark min-h-10 px-4 text-sm"><Plus className="size-4" />Add service</button>;
  const pending = f.licensingStatus === "pending";
  const err = (k: string) => errors[k] && <p className="field-error">{errors[k]}</p>;

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-(--shadow-card)">
      {service && (
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={service.image || "/images/placeholder.svg"} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
          <span className="min-w-0 flex-1"><span className="block truncate font-bold text-charcoal">{service.title}</span><span className="block truncate text-xs">/{service.slug} · order {service.order}</span></span>
          <span className="hidden flex-wrap gap-1.5 sm:flex">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${service.active ? "bg-aqua/20 text-aqua-ink" : "bg-gray-200"}`}>{service.active ? "Active" : "Inactive"}</span>
            {service.licensingStatus === "pending" && <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">Licensing pending</span>}
            <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-bold">{service.bookingEnabled && service.licensingStatus !== "pending" ? "Bookable" : "Not bookable"}</span>
          </span>
          <ChevronDown className={`size-5 shrink-0 transition ${open ? "rotate-180" : ""}`} />
        </button>
      )}
      {open && (
        <div className={`grid gap-5 p-4 sm:p-5 lg:grid-cols-2 ${service ? "border-t border-mist" : ""}`}>
          {!service && <h2 className="font-bold lg:col-span-2">New service</h2>}
          <div><label className="field-label">Title</label><input className="field" value={f.title} onChange={(e) => { set("title", e.target.value); if (!service) set("slug", slugify(e.target.value)); }} />{err("title")}</div>
          <div><label className="field-label">Slug</label><input className="field font-mono text-sm" value={f.slug} onChange={(e) => set("slug", slugify(e.target.value))} />{err("slug")}</div>
          <div className="lg:col-span-2"><label className="field-label">Short description</label><textarea rows={2} className="field" value={f.shortDescription} onChange={(e) => set("shortDescription", e.target.value)} />{err("shortDescription")}</div>
          <div className="lg:col-span-2"><label className="field-label">Detailed description</label><textarea rows={5} className="field" value={f.detailedDescription} onChange={(e) => set("detailedDescription", e.target.value)} /><p className="mt-1 text-xs">Leave a blank line between paragraphs.</p></div>
          <div className="lg:col-span-2"><label className="field-label">Highlights (one per line)</label><textarea rows={4} className="field" value={f.highlights.join("\n")} onChange={(e) => set("highlights", e.target.value.split("\n"))} /></div>
          <ImageUpload label="Featured image (1200×900)" folder="pages" value={f.image} onChange={(v) => set("image", v)} />
          <div className="grid content-start gap-4">
            <div><label className="field-label">Image alt text</label><input className="field" value={f.imageAlt} onChange={(e) => set("imageAlt", e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="field-label">Display order</label><input type="number" min={0} className="field" value={f.order} onChange={(e) => set("order", Number(e.target.value))} /></div>
              <div><label className="field-label">CTA label</label><input className="field" value={f.ctaLabel} onChange={(e) => set("ctaLabel", e.target.value)} /></div>
            </div>
            <div><label className="field-label">Licensing status</label>
              <select className="field" value={f.licensingStatus} onChange={(e) => set("licensingStatus", e.target.value as AdminService["licensingStatus"])}>
                <option value="not_required">Not required</option><option value="pending">Pending (blocks booking)</option><option value="licensed">Licensed</option>
              </select></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-aqua-dark" checked={f.active} onChange={(e) => set("active", e.target.checked)} />Active (shown on website)</label>
            <label className={`flex items-center gap-2 text-sm ${pending ? "opacity-50" : ""}`}><input type="checkbox" className="size-4 accent-aqua-dark" checked={f.bookingEnabled && !pending} disabled={pending} onChange={(e) => set("bookingEnabled", e.target.checked)} />Online booking available</label>
            {pending && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Booking stays disabled while licensing is pending. After licensing is approved, set status to Licensed and enable booking.</p>}
          </div>
          <div className="flex flex-wrap justify-between gap-2 lg:col-span-2">
            {service ? <button type="button" onClick={remove} className="btn min-h-10 px-4 text-sm text-red-600 hover:bg-red-50"><Trash2 className="size-4" />Delete</button> : <button type="button" onClick={() => setOpen(false)} className="btn-outline min-h-10 px-4 text-sm">Cancel</button>}
            <button type="button" onClick={save} disabled={busy} className="btn-primary min-h-10 px-5 text-sm"><Save className="size-4" />{busy ? "Saving..." : "Save service"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
