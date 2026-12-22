import Link from "next/link";
import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, Inbox, MessageSquareQuote, MailWarning } from "lucide-react";
import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { emailConfigured } from "@/lib/email/mailer";
import { Booking } from "@/models/Booking";
import { Inquiry } from "@/models/Inquiry";
import { Testimonial } from "@/models/Testimonial";
import { PageHeader, StatusBadge, fmtDateTime } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  await requireAdminPage();
  await connectDB();
  const [total, pending, confirmed, inquiries, unread, pendingReviews, recentBookings, recentInquiries] = await Promise.all([
    Booking.countDocuments(),
    Booking.countDocuments({ status: "pending" }),
    Booking.countDocuments({ status: "confirmed" }),
    Inquiry.countDocuments(),
    Inquiry.countDocuments({ read: false }),
    Testimonial.countDocuments({ status: "pending" }),
    Booking.find().sort({ createdAt: -1 }).limit(6).select("reference fullName serviceTitle status createdAt preferredDate").lean(),
    Inquiry.find().sort({ createdAt: -1 }).limit(6).select("fullName service type status read createdAt").lean(),
  ]);
  const stats = [
    { label: "Total booking requests", value: total, icon: CalendarClock, href: "/admin/bookings" },
    { label: "Pending bookings", value: pending, icon: CalendarCheck, href: "/admin/bookings?status=pending", highlight: pending > 0 },
    { label: "Confirmed bookings", value: confirmed, icon: CheckCircle2, href: "/admin/bookings?status=confirmed" },
    { label: "Total inquiries", value: inquiries, icon: Inbox, href: "/admin/inquiries", sub: unread ? `${unread} unread` : undefined },
    { label: "Pending testimonials", value: pendingReviews, icon: MessageSquareQuote, href: "/admin/testimonials?status=pending", highlight: pendingReviews > 0 },
  ];
  return (
    <>
      <PageHeader title="Dashboard" description="Overview of website requests and content awaiting action." />
      {!emailConfigured() && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <MailWarning className="size-5 shrink-0" />
          <p><strong>Email notifications are off.</strong> SMTP is not configured, so new requests are saved here but no emails are sent. Add the SMTP environment variables to enable notifications.</p>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, href, highlight, sub }) => (
          <Link key={label} href={href} className={`group rounded-2xl p-5 shadow-(--shadow-card) transition hover:-translate-y-0.5 ${highlight ? "bg-charcoal text-white" : "bg-white"}`}>
            <div className="flex items-center justify-between">
              <Icon className={`size-6 ${highlight ? "text-aqua" : "text-aqua-ink"}`} />
              <ArrowRight className="size-4 opacity-0 transition group-hover:opacity-100" />
            </div>
            <p className={`mt-4 font-display text-3xl font-extrabold ${highlight ? "text-white" : "text-charcoal"}`}>{value}</p>
            <p className={`mt-1 text-sm ${highlight ? "text-white/70" : ""}`}>{label}</p>
            {sub && <p className="mt-1 text-xs font-semibold text-aqua-ink">{sub}</p>}
          </Link>
        ))}
      </div>
      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl bg-white p-6 shadow-(--shadow-card)">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Recent booking requests</h2><Link href="/admin/bookings" className="text-sm font-semibold text-aqua-ink">View all</Link></div>
          {recentBookings.length === 0 ? <p className="mt-4 text-sm">No booking requests yet.</p> : (
            <ul className="mt-4 divide-y divide-mist">
              {recentBookings.map((b) => (
                <li key={String(b._id)}><Link href={`/admin/bookings?q=${encodeURIComponent(b.reference)}`} className="flex items-center justify-between gap-3 py-3 hover:text-charcoal">
                  <span className="min-w-0"><span className="block truncate font-semibold text-charcoal">{b.fullName}</span><span className="block truncate text-xs">{b.serviceTitle} · {fmtDateTime(b.createdAt)}</span></span>
                  <StatusBadge status={b.status} />
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="rounded-2xl bg-white p-6 shadow-(--shadow-card)">
          <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Recent inquiries</h2><Link href="/admin/inquiries" className="text-sm font-semibold text-aqua-ink">View all</Link></div>
          {recentInquiries.length === 0 ? <p className="mt-4 text-sm">No inquiries yet.</p> : (
            <ul className="mt-4 divide-y divide-mist">
              {recentInquiries.map((q) => (
                <li key={String(q._id)}><Link href={`/admin/inquiries?q=${encodeURIComponent(q.fullName)}`} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0"><span className={`block truncate text-charcoal ${q.read ? "font-medium" : "font-bold"}`}>{!q.read && <span className="mr-2 inline-block size-2 rounded-full bg-aqua" aria-label="Unread" />}{q.fullName}</span><span className="block truncate text-xs">{q.service} · {fmtDateTime(q.createdAt)}</span></span>
                  <StatusBadge status={q.status} />
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
