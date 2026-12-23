import { Suspense } from "react";
import Link from "next/link";
import { MessageSquareHeart } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { TestimonialCard } from "@/components/sections/TestimonialCard";
import { TestimonialForm } from "@/components/forms/TestimonialForm";
import { Reveal } from "@/components/shared/Reveal";
import { getPage, getPublishedTestimonials, getServices } from "@/lib/data/public";
import { pageStr } from "@/lib/content/page-fields";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("testimonials");

async function TestimonialList({ searchParams, emptyHeading, emptyText }: { searchParams: Promise<{ page?: string }>; emptyHeading: string; emptyText: string }) {
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "1", 10) || 1);
  const data = await getPublishedTestimonials(page, 9);
  if (data.items.length === 0) {
    return (
      <div className="card mx-auto max-w-2xl p-10 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-aqua/15 text-aqua-ink"><MessageSquareHeart className="size-8" strokeWidth={1.6} /></span>
        <h2 className="mt-6 text-2xl font-extrabold">{emptyHeading}</h2>
        <p className="mt-3 text-lg leading-relaxed">{emptyText}</p>
        <a href="#share" className="btn-primary mt-8">Share Your Experience</a>
      </div>
    );
  }
  return (
    <>
      <h2 className="sr-only">Published testimonials</h2>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data.items.map((t, i) => (<Reveal key={t._id} delay={(i % 3) * 80} className="h-full"><TestimonialCard t={t} /></Reveal>))}
      </div>
      {data.pages > 1 && (
        <nav aria-label="Testimonials pagination" className="mt-12 flex items-center justify-center gap-2">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((n) => (
            <Link key={n} href={n === 1 ? "/testimonials" : `/testimonials?page=${n}`} scroll={false} aria-current={n === data.page ? "page" : undefined}
              className={`grid size-11 place-items-center rounded-xl font-semibold transition ${n === data.page ? "bg-charcoal text-white" : "bg-white text-charcoal shadow-(--shadow-card) hover:text-aqua-ink"}`}>
              {n}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading testimonials">
      {[0, 1, 2].map((i) => (<div key={i} className="card h-64 animate-pulse bg-white p-7"><div className="h-6 w-8 rounded bg-mist" /><div className="mt-6 space-y-3"><div className="h-3 rounded bg-mist" /><div className="h-3 rounded bg-mist" /><div className="h-3 w-2/3 rounded bg-mist" /></div></div>))}
    </div>
  );
}

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const [{ content: c }, services] = await Promise.all([getPage("testimonials"), getServices()]);
  return (
    <>
      <PageHero eyebrow="Testimonials" heading={pageStr(c, "heroHeading")} text={pageStr(c, "heroText")} image={pageStr(c, "heroImage")} alt="Caring hands held together" />
      <section className="bg-mist py-20 sm:py-24">
        <div className="container-x">
          <Suspense fallback={<ListSkeleton />}>
            <TestimonialList searchParams={searchParams} emptyHeading={pageStr(c, "emptyHeading")} emptyText={pageStr(c, "emptyText")} />
          </Suspense>
        </div>
      </section>
      <section id="share" className="scroll-mt-28 py-20 sm:py-24" aria-labelledby="share-heading">
        <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="share-heading" eyebrow="Your feedback" title={pageStr(c, "formHeading")} text={pageStr(c, "formText")} />
          <Reveal className="card p-6 sm:p-9"><TestimonialForm services={services.map((s) => s.title)} /></Reveal>
        </div>
      </section>
    </>
  );
}
