"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Mail, MailOpen, Phone, Save, Trash2 } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { StatusBadge, fmtDate, fmtDateTime } from "./ui";

export type AdminInquiry = {
  _id: string; type: string; fullName: string; email: string; phone: string; service: string; preferredDate?: string; preferredTime?: string;
  location?: string; message?: string; status: string; read: boolean; internalNotes?: string; notificationEmail?: string; acknowledgementEmail?: string; createdAt: string;
};
const TYPE_LABEL: Record<string, string> = { service_request: "Service request", quote: "Quote request", information: "Information request" };

export function InquiryRow({ inquiry: q, initiallyOpen = false }: { inquiry: AdminInquiry; initiallyOpen?: boolean }) {
  const router = useRouter();
  const { api, toast, confirm } = useAdmin();
  const [open, setOpen] = useState(initiallyOpen);
  const [read, setRead] = useState(q.read);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ status: q.status, internalNotes: q.internalNotes ?? "" });

  const setReadState = async (value: boolean, silent = false) => {
    const res = await api("PATCH", `/api/admin/inquiries/${q._id}`, { read: value });
    if (!res.ok) return toast("error", res.error);
    setRead(value);
    if (!silent) toast("success", value ? "Marked as read." : "Marked as unread.");
    router.refresh();
  };
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && !read) setReadState(true, true);
  };
  const save = async () => {
    setSaving(true);
    const res = await api("PATCH", `/api/admin/inquiries/${q._id}`, form);
    setSaving(false);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Inquiry updated.");
    router.refresh();
  };
  const remove = async () => {
    if (!(await confirm({ title: "Delete inquiry?", message: `Permanently delete the inquiry from ${q.fullName}?`, confirmLabel: "Delete", danger: true }))) return;
    const res = await api("DELETE", `/api/admin/inquiries/${q._id}`);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Inquiry deleted.");
    router.refresh();
  };

  return (
    <li className={`overflow-hidden rounded-2xl bg-white shadow-(--shadow-card) ${!read ? "ring-2 ring-aqua/40" : ""}`}>
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
        {!read && <span className="size-2.5 shrink-0 rounded-full bg-aqua" aria-label="Unread" />}
        <div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[1.2fr_1fr_1fr] sm:items-center sm:gap-4">
          <span className="min-w-0"><span className={`block truncate text-charcoal ${read ? "font-semibold" : "font-extrabold"}`}>{q.fullName}</span><span className="block truncate text-xs">{fmtDateTime(q.createdAt)}</span></span>
          <span className="truncate text-sm">{q.service}</span>
          <span className="text-sm">{TYPE_LABEL[q.type] ?? q.type}</span>
        </div>
        <StatusBadge status={q.status} />
        <ChevronDown className={`size-5 shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-6 border-t border-mist p-4 sm:p-5 lg:grid-cols-2">
          <dl className="grid gap-3 text-sm">
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${q.email}`} className="btn-outline min-h-9 px-3 text-sm"><Mail className="size-4" />{q.email}</a>
              <a href={`tel:${q.phone}`} className="btn-outline min-h-9 px-3 text-sm"><Phone className="size-4" />{q.phone}</a>
            </div>
            <div><dt className="font-semibold text-charcoal">Location</dt><dd>{q.location || "—"}</dd></div>
            <div><dt className="font-semibold text-charcoal">Preferred date / time</dt><dd>{q.preferredDate ? fmtDate(q.preferredDate) : "—"} {q.preferredTime}</dd></div>
            <div><dt className="font-semibold text-charcoal">Message</dt><dd className="whitespace-pre-wrap">{q.message || "—"}</dd></div>
            <div className="flex flex-wrap items-center gap-2"><dt className="font-semibold text-charcoal">Emails:</dt><dd className="flex gap-2">Business <StatusBadge status={q.notificationEmail ?? "pending"} /> Customer <StatusBadge status={q.acknowledgementEmail ?? "pending"} /></dd></div>
          </dl>
          <div className="grid content-start gap-4">
            <div><label className="field-label" htmlFor={`st-${q._id}`}>Status</label>
              <select id={`st-${q._id}`} className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="new">New</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="archived">Archived</option>
              </select></div>
            <div><label className="field-label" htmlFor={`n-${q._id}`}>Internal notes</label><textarea id={`n-${q._id}`} rows={3} className="field" value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} /></div>
            <div className="flex flex-wrap justify-between gap-2">
              <div className="flex gap-2">
                <button type="button" onClick={remove} className="btn min-h-10 px-4 text-sm text-red-600 hover:bg-red-50"><Trash2 className="size-4" />Delete</button>
                <button type="button" onClick={() => setReadState(!read)} className="btn-outline min-h-10 px-4 text-sm">{read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}{read ? "Mark unread" : "Mark read"}</button>
              </div>
              <button type="button" onClick={save} disabled={saving} className="btn-primary min-h-10 px-5 text-sm"><Save className="size-4" />{saving ? "Saving..." : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
