import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { escapeRegex } from "@/lib/validation/sanitize";
import { BOOKING_STATUSES, Booking } from "@/models/Booking";
import { EmptyState, FilterBar, PageHeader, Pagination, buildHref } from "@/components/admin/ui";
import { BookingRow, type AdminBooking } from "@/components/admin/BookingRow";

export const metadata = { title: "Bookings" };
const PER_PAGE = 20;
type SP = Promise<{ q?: string; status?: string; service?: string; page?: string }>;

export default async function BookingsPage({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const status = BOOKING_STATUSES.includes(sp.status as never) ? sp.status : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (sp.service) filter.serviceSlug = String(sp.service).slice(0, 80);
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }, { reference: rx }, { location: rx }];
  }
  await connectDB();
  const [total, docs, services] = await Promise.all([
    Booking.countDocuments(filter),
    Booking.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
    Booking.distinct("serviceSlug"),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const items = serialize<AdminBooking[]>(docs);

  return (
    <>
      <PageHeader title="Booking requests" description={`${total} ${total === 1 ? "request" : "requests"}${status ? ` · ${status}` : ""}. All bookings start as pending requests.`} />
      <FilterBar>
        <div className="flex-1"><label htmlFor="q" className="field-label">Search</label><input id="q" name="q" defaultValue={q} className="field" placeholder="Name, email, phone, reference, location" /></div>
        <div><label htmlFor="status" className="field-label">Status</label>
          <select id="status" name="status" defaultValue={status} className="field"><option value="">All statuses</option>{BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}</select>
        </div>
        <div><label htmlFor="service" className="field-label">Service</label>
          <select id="service" name="service" defaultValue={sp.service ?? ""} className="field"><option value="">All services</option>{services.map((s) => <option key={s} value={s}>{s}</option>)}</select>
        </div>
        <button className="btn-dark">Filter</button>
      </FilterBar>
      {items.length === 0 ? <EmptyState title="No booking requests found" text={q || status ? "Try adjusting your filters." : "New booking requests from the website will appear here."} /> : (
        <ul className="space-y-3">{items.map((b) => <BookingRow key={b._id} booking={b} initiallyOpen={items.length === 1} />)}</ul>
      )}
      <Pagination page={page} pages={pages} makeHref={(p) => buildHref("/admin/bookings", { q, status, service: sp.service, page: p })} />
    </>
  );
}
