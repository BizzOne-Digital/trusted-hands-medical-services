import Link from "next/link";
import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { DEFAULT_PAGES } from "@/lib/content/defaults";
import { PAGE_FIELDS, type PageContent } from "@/lib/content/page-fields";
import { PAGE_SLUGS, Page, type PageSlug } from "@/models/Page";
import { PageHeader } from "@/components/admin/ui";
import { PageEditor } from "@/components/admin/PageEditor";

export const metadata = { title: "Pages" };
const LABELS: Record<PageSlug, string> = { home: "Home", about: "About Us", services: "Services", testimonials: "Testimonials", contact: "Contact" };

export default async function PagesAdmin({ searchParams }: { searchParams: Promise<{ slug?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const slug: PageSlug = PAGE_SLUGS.includes(sp.slug as PageSlug) ? (sp.slug as PageSlug) : "home";
  await connectDB();
  const doc = await Page.findOne({ slug }).select("seoTitle seoDescription content updatedAt").lean();
  const base = DEFAULT_PAGES[slug];
  const content: PageContent = { ...base.content, ...((doc?.content as PageContent) ?? {}) };
  return (
    <>
      <PageHeader title="Page content" description="Edit headings, text, images, calls to action, and SEO for each public page. Changes go live as soon as you save." />
      <div className="mb-6 flex flex-wrap gap-2">
        {PAGE_SLUGS.map((s) => (
          <Link key={s} href={`/admin/pages?slug=${s}`} aria-current={s === slug ? "page" : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold transition ${s === slug ? "bg-charcoal text-white" : "bg-white text-charcoal shadow-(--shadow-card) hover:text-aqua-ink"}`}>{LABELS[s]}</Link>
        ))}
      </div>
      <PageEditor key={slug} slug={slug} label={LABELS[slug]} fields={PAGE_FIELDS[slug]} initial={{ seoTitle: doc?.seoTitle || base.seoTitle, seoDescription: doc?.seoDescription || base.seoDescription, content }} />
    </>
  );
}
