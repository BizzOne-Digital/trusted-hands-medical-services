import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { TESTIMONIAL_STATUSES, Testimonial } from "@/models/Testimonial";
import { EmptyState, PageHeader, Pagination, buildHref } from "@/components/admin/ui";
import { TestimonialEditor, type AdminTestimonial } from "@/components/admin/TestimonialEditor";

export const metadata = { title: "Testimonials" };
const PER_PAGE = 20;

export default async function TestimonialsAdmin({ searchParams }: { searchParams: Promise<{ status?: string; page?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const status = TESTIMONIAL_STATUSES.includes(sp.status as never) ? sp.status! : "";
  const page = Math.max(1, Number(sp.page) || 1);
  await connectDB();
  const filter = status ? { status: status as (typeof TESTIMONIAL_STATUSES)[number] } : {};
  const [total, docs, counts] = await Promise.all([
    Testimonial.countDocuments(filter),
    Testimonial.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).lean(),
    Testimonial.aggregate<{ _id: string; n: number }>([{ $group: { _id: "$status", n: { $sum: 1 } } }]),
  ]);
  const count = (s: string) => counts.find((c) => c._id === s)?.n ?? 0;
  const items = serialize<AdminTestimonial[]>(docs);
  const tabs = [{ v: "", label: "All", n: counts.reduce((a, c) => a + c.n, 0) }, ...TESTIMONIAL_STATUSES.map((s) => ({ v: s, label: s[0].toUpperCase() + s.slice(1), n: count(s) }))];
  return (
    <>
      <PageHeader title="Testimonials" description="Approve, publish, edit, or remove testimonials. Only approved and published reviews appear on the website." />
      <div className="mb-5 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link key={t.v} href={buildHref("/admin/testimonials", { status: t.v })} aria-current={status === t.v ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${status === t.v ? "bg-charcoal text-white" : "bg-white text-charcoal shadow-(--shadow-card) hover:text-aqua-ink"}`}>
            {t.label} <span className="opacity-60">{t.n}</span>
          </Link>
        ))}
      </div>
      <div className="mb-6"><TestimonialEditor /></div>
      {items.length === 0 ? <EmptyState title="No testimonials" text="Submissions from the Testimonials page will appear here for review." /> : (
        <ul className="space-y-3">{items.map((t) => <li key={t._id}><TestimonialEditor testimonial={t} /></li>)}</ul>
      )}
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} makeHref={(p) => buildHref("/admin/testimonials", { status, page: p })} />
    </>
  );
}
