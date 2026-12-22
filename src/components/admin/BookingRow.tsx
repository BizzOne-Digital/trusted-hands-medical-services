"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Mail, Phone, Save, Trash2 } from "lucide-react";
import { useAdmin } from "./AdminProvider";
import { StatusBadge, fmtDate, fmtDateTime } from "./ui";

export type AdminBooking = {
  _id: string; reference: string; fullName: string; email: string; phone: string; serviceSlug: string; serviceTitle: string;
  preferredDate?: string; preferredTime?: string; location?: string; message?: string; status: string; internalNotes?: string;
  notificationEmail?: string; acknowledgementEmail?: string; confirmationEmail?: string; createdAt: string;
};

export function BookingRow({ booking: b, initiallyOpen = false }: { booking: AdminBooking; initiallyOpen?: boolean }) {
  const router = useRouter();
  const { api, toast, confirm } = useAdmin();
  const [open, setOpen] = useState(initiallyOpen);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ status: b.status, internalNotes: b.internalNotes ?? "", preferredDate: b.preferredDate?.slice(0, 10) ?? "", preferredTime: b.preferredTime ?? "", sendConfirmation: true });

  const save = async () => {
    setSaving(true);
    const res = await api<{ email?: string }>("PATCH", `/api/admin/bookings/${b._id}`, form);
    setSaving(false);
    if (!res.ok) return toast("error", res.error);
    const email = res.data.email;
    toast(email === "failed" ? "error" : "success",
      email === "sent" ? "Booking updated and confirmation email sent." : email === "failed" ? "Booking updated, but the confirmation email failed to send." : email === "skipped" ? "Booking updated. Email is not configured, so no confirmation was sent." : "Booking updated.");
    router.refresh();
  };
  const remove = async () => {
    if (!(await confirm({ title: "Delete booking?", message: `Permanently delete booking ${b.reference} from ${b.fullName}? This cannot be undone.`, confirmLabel: "Delete", danger: true }))) return;
    const res = await api("DELETE", `/api/admin/bookings/${b._id}`);
    if (!res.ok) return toast("error", res.error);
    toast("success", "Booking deleted.");
    router.refresh();
  };

  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-(--shadow-card)">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-4 p-4 text-left sm:p-5">
        <div className="grid min-w-0 flex-1 gap-1 sm:grid-cols-[1.2fr_1fr_1fr] sm:items-center sm:gap-4">
          <span className="min-w-0"><span className="block truncate font-bold text-charcoal">{b.fullName}</span><span className="block truncate text-xs">{b.reference} · received {fmtDateTime(b.createdAt)}</span></span>
          <span className="truncate text-sm">{b.serviceTitle}</span>
          <span className="text-sm">{fmtDate(b.preferredDate)} {b.preferredTime && `at ${b.preferredTime}`}</span>
        </div>
        <StatusBadge status={b.status} />
        <ChevronDown className={`size-5 shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="grid gap-6 border-t border-mist p-4 sm:p-5 lg:grid-cols-2">
          <dl className="grid gap-3 text-sm">
            <div className="flex flex-wrap gap-3">
              <a href={`mailto:${b.email}`} className="btn-outline min-h-9 px-3 text-sm"><Mail className="size-4" />{b.email}</a>
              <a href={`tel:${b.phone}`} className="btn-outline min-h-9 px-3 text-sm"><Phone className="size-4" />{b.phone}</a>
            </div>
            <div><dt className="font-semibold text-charcoal">Location</dt><dd>{b.location || "—"}</dd></div>
            <div><dt className="font-semibold text-charcoal">Message</dt><dd className="whitespace-pre-wrap">{b.message || "—"}</dd></div>
            <div className="flex flex-wrap items-center gap-2"><dt className="font-semibold text-charcoal">Emails:</dt>
              <dd className="flex flex-wrap gap-2">Business <StatusBadge status={b.notificationEmail ?? "pending"} /> Customer <StatusBadge status={b.acknowledgementEmail ?? "pending"} />{b.confirmationEmail && <>Confirmation <StatusBadge status={b.confirmationEmail} /></>}</dd>
            </div>
          </dl>
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div><label className="field-label" htmlFor={`st-${b._id}`}>Status</label>
                <select id={`st-${b._id}`} className="field" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {["pending", "confirmed", "completed", "cancelled"].map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
                </select></div>
              <div><label className="field-label" htmlFor={`d-${b._id}`}>Date</label><input id={`d-${b._id}`} type="date" className="field" value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} /></div>
              <div><label className="field-label" htmlFor={`t-${b._id}`}>Time</label><input id={`t-${b._id}`} type="time" className="field" value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })} /></div>
            </div>
            {form.status === "confirmed" && (
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-aqua-dark" checked={form.sendConfirmation} onChange={(e) => setForm({ ...form, sendConfirmation: e.target.checked })} />Email a confirmation to the customer</label>
            )}
            <div><label className="field-label" htmlFor={`n-${b._id}`}>Internal notes</label><textarea id={`n-${b._id}`} rows={3} className="field" value={form.internalNotes} onChange={(e) => setForm({ ...form, internalNotes: e.target.value })} placeholder="Visible to administrators only" /></div>
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" onClick={remove} className="btn min-h-10 px-4 text-sm text-red-600 hover:bg-red-50"><Trash2 className="size-4" />Delete</button>
              <button type="button" onClick={save} disabled={saving} className="btn-primary min-h-10 px-5 text-sm"><Save className="size-4" />{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </div>
        </div>
      )}
    </li>
  );
}
