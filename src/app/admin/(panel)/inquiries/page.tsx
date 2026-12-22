import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { escapeRegex } from "@/lib/validation/sanitize";
import { INQUIRY_STATUSES, INQUIRY_TYPES, Inquiry } from "@/models/Inquiry";
import { EmptyState, FilterBar, PageHeader, Pagination, buildHref } from "@/components/admin/ui";
import { InquiryRow, type AdminInquiry } from "@/components/admin/InquiryRow";

export const metadata = { title: "Inquiries" };
const PER_PAGE = 20;
type SP = Promise<{ q?: string; status?: string; type?: string; read?: string; page?: string }>;

export default async function InquiriesPage({ searchParams }: { searchParams: SP }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const status = INQUIRY_STATUSES.includes(sp.status as never) ? sp.status : "";
  const type = INQUIRY_TYPES.includes(sp.type as never) ? sp.type : "";
  const read = sp.read === "unread" || sp.read === "read" ? sp.read : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;
  if (type) filter.type = type;
  if (read) filter.read = read === "read";
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: "i" };
    filter.$or = [{ fullName: rx }, { email: rx }, { phone: rx }, { service: rx }, { location: rx }, { message: rx }];
  }
  await connectDB();
  const [total, docs] = await Promise.all([
    Inquiry.countDocuments(filter),
    Inquiry.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const items = serialize<AdminInquiry[]>(docs);
  return (
    <>
      <PageHeader title="Inquiries" description={`${total} ${total === 1 ? "inquiry" : "inquiries"}: service requests, quote requests, and information requests.`} />
      <FilterBar>
        <div className="flex-1"><label htmlFor="q" className="field-label">Search</label><input id="q" name="q" defaultValue={q} className="field" placeholder="Name, email, service, message" /></div>
        <div><label htmlFor="type" className="field-label">Type</label>
          <select id="type" name="type" defaultValue={type} className="field"><option value="">All types</option><option value="service_request">Service request</option><option value="quote">Quote</option><option value="information">Information</option></select></div>
        <div><label htmlFor="status" className="field-label">Status</label>
          <select id="status" name="status" defaultValue={status} className="field"><option value="">All statuses</option>{INQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s.replace("_", " ")}</option>)}</select></div>
        <div><label htmlFor="read" className="field-label">Read</label>
          <select id="read" name="read" defaultValue={read} className="field"><option value="">All</option><option value="unread">Unread</option><option value="read">Read</option></select></div>
        <button className="btn-dark">Filter</button>
      </FilterBar>
      {items.length === 0 ? <EmptyState title="No inquiries found" text={q || status || type || read ? "Try adjusting your filters." : "Contact form submissions will appear here."} /> : (
        <ul className="space-y-3">{items.map((i) => <InquiryRow key={i._id} inquiry={i} initiallyOpen={items.length === 1} />)}</ul>
      )}
      <Pagination page={page} pages={pages} makeHref={(p) => buildHref("/admin/inquiries", { q, status, type, read, page: p })} />
    </>
  );
}
