"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Eye, EyeOff, Pencil, Plus, Save, Star, Trash2, X } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { StatusBadge, fmtDateTime } from "./ui";

export type AdminTestimonial = { _id: string; name: string; email?: string; service?: string; rating?: number; content: string; consent: boolean; status: string; published: boolean; publishedAt?: string; createdAt: string };

export function TestimonialEditor({ testimonial: t }: { testimonial?: AdminTestimonial }) {
  const router = useRouter();
  const { api, toast, confirm } = useAdmin();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const blank = { name: "", service: "", rating: "" as number | "", content: "", status: "approved", published: true };
  const [form, setForm] = useState(t ? { name: t.name, service: t.service ?? "", rating: (t.rating ?? "") as number | "", content: t.content, status: t.status, published: t.published } : blank);

  const patch = async (body: Record<string, unknown>, msg: string) => {
    setBusy(true);
    const res = t ? await api("PATCH", `/api/admin/testimonials/${t._id}`, body) : await api("POST", "/api/admin/testimonials", body);
    setBusy(false);
    if (!res.ok) { toast("error", res.error); return false; }
    toast("success", msg);
    router.refresh();
    return true;
  };
  const saveForm = async () => {
    const ok = await patch({ ...form, rating: form.rating === "" ? null : Number(form.rating) }, t ? "Testimonial saved." : "Testimonial added.");
    if (ok) { setEditing(false); if (!t) setForm(blank); }
  };
  const remove = async () => {
    if (!t || !(await confirm({ title: "Delete testimonial?", message: `Permanently delete the testimonial from ${t.name}?`, confirmLabel: "Delete", danger: true }))) return;
    const res = await api("DELETE", `/api/admin/testimonials/${t._id}`);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Testimonial deleted.");
    router.refresh();
  };

  if (!t && !editing) return <button type="button" className="btn-dark min-h-10 px-4 text-sm" onClick={() => setEditing(true)}><Plus className="size-4" />Add testimonial</button>;

  const fields = (
    <div className="grid gap-4 sm:grid-cols-2">
      {!t && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900 sm:col-span-2">Only add feedback you actually received, with the person&apos;s permission to publish it.</p>}
      <div><label className="field-label">Name</label><input className="field" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div><label className="field-label">Service</label><input className="field" value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} /></div>
      <div><label className="field-label">Rating</label>
        <select className="field" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value === "" ? "" : Number(e.target.value) })}><option value="">No rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></div>
      <div><label className="field-label">Status</label>
        <select className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></div>
      <div className="sm:col-span-2"><label className="field-label">Content</label><textarea rows={4} className="field" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} /></div>
      <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="size-4 accent-aqua-dark" checked={form.published} disabled={form.status !== "approved"} onChange={(e) => setForm({ ...form, published: e.target.checked })} />Published on website (approved only)</label>
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className="btn-outline min-h-10 px-4 text-sm" onClick={() => setEditing(false)}><X className="size-4" />Cancel</button>
        <button type="button" className="btn-primary min-h-10 px-5 text-sm" disabled={busy} onClick={saveForm}><Save className="size-4" />{busy ? "Saving..." : "Save"}</button>
      </div>
    </div>
  );

  if (!t) return <div className="rounded-2xl bg-white p-5 shadow-(--shadow-card)"><h2 className="mb-4 font-bold">New testimonial</h2>{fields}</div>;

  return (
    <div className="rounded-2xl bg-white p-5 shadow-(--shadow-card)">
      {editing ? fields : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-bold text-charcoal">{t.name} {t.service && <span className="font-normal text-body">· {t.service}</span>}</p>
              <p className="text-xs">{t.email || "no email"} · submitted {fmtDateTime(t.createdAt)} · consent {t.consent ? "given" : "not given"}</p>
            </div>
            <div className="flex items-center gap-2"><StatusBadge status={t.status} />{t.published ? <span className="rounded-full bg-charcoal px-2.5 py-0.5 text-xs font-bold text-white">Live</span> : <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-bold">Hidden</span>}</div>
          </div>
          {t.rating ? <div className="mt-2 flex gap-0.5" aria-label={`${t.rating} of 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={`size-4 ${n <= t.rating! ? "fill-aqua text-aqua" : "text-charcoal/20"}`} />)}</div> : null}
          <p className="mt-3 text-[15px] whitespace-pre-wrap text-charcoal">{t.content}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {t.status !== "approved" && <button type="button" disabled={busy} className="btn-primary min-h-9 px-3 text-sm" onClick={() => patch({ status: "approved", published: true }, "Approved and published.")}><Check className="size-4" />Approve &amp; publish</button>}
            {t.status === "approved" && (t.published
              ? <button type="button" disabled={busy} className="btn-outline min-h-9 px-3 text-sm" onClick={() => patch({ published: false }, "Unpublished.")}><EyeOff className="size-4" />Unpublish</button>
              : <button type="button" disabled={busy} className="btn-outline min-h-9 px-3 text-sm" onClick={() => patch({ published: true }, "Published.")}><Eye className="size-4" />Publish</button>)}
            {t.status !== "rejected" && <button type="button" disabled={busy} className="btn-outline min-h-9 px-3 text-sm" onClick={() => patch({ status: "rejected", published: false }, "Rejected.")}><X className="size-4" />Reject</button>}
            <button type="button" className="btn-outline min-h-9 px-3 text-sm" onClick={() => setEditing(true)}><Pencil className="size-4" />Edit</button>
            <button type="button" className="btn min-h-9 px-3 text-sm text-red-600 hover:bg-red-50" onClick={remove}><Trash2 className="size-4" />Delete</button>
          </div>
        </>
      )}
    </div>
  );
}
