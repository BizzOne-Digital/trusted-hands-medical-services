import Link from "next/link";
import { ArrowRight, Check, Info } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { LicensingBadge, LicensingNotice } from "@/components/sections/LicensingNotice";
import { Reveal } from "@/components/shared/Reveal";
import { SmartImage } from "@/components/shared/SmartImage";
import { BookButton } from "@/components/shared/BookingProvider";
import { getPage, getServices, getSettings } from "@/lib/data/public";
import { pageStr } from "@/lib/content/page-fields";
import { absoluteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("services");

export default async function ServicesPage() {
  const [{ content: c }, services, settings] = await Promise.all([getPage("services"), getServices(), getSettings()]);
  const ld = services.map((s) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    description: s.shortDescription,
    url: absoluteUrl(`/services#${s.slug}`),
    provider: { "@type": "Organization", name: settings.businessName, url: absoluteUrl("/") },
  }));

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <PageHero eyebrow="Our services" heading={pageStr(c, "heroHeading")} text={pageStr(c, "heroText")} image={pageStr(c, "heroImage")} alt="Bright, comfortable residential living room" />

      <section className="py-16 sm:py-20">
        <div className="container-x">
          <Reveal className="mx-auto max-w-3xl text-center text-lg leading-relaxed">{pageStr(c, "introText")}</Reveal>
          <nav aria-label="Services on this page" className="mt-8 flex flex-wrap justify-center gap-3">
            {services.map((s) => (<a key={s.slug} href={`#${s.slug}`} className="rounded-full border border-charcoal/15 px-4 py-2 text-sm font-semibold text-charcoal transition hover:border-aqua hover:text-aqua-ink">{s.title}</a>))}
          </nav>
        </div>
      </section>

      {services.map((s, i) => {
        const pending = s.licensingStatus === "pending";
        const reverse = i % 2 === 1;
        return (
          <section key={s.slug} id={s.slug} className={`scroll-mt-28 py-16 sm:py-24 ${i % 2 === 0 ? "bg-mist" : "bg-white"}`} aria-labelledby={`${s.slug}-title`}>
            <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
              <Reveal className={reverse ? "lg:order-2" : ""}>
                <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] shadow-(--shadow-lift)">
                  <SmartImage src={s.image} alt={s.imageAlt || s.title} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                  {pending && <div className="absolute top-4 left-4"><LicensingBadge /></div>}
                </div>
              </Reveal>
              <div>
                <SectionHeading id={`${s.slug}-title`} eyebrow={`Service 0${i + 1}`} title={s.title} />
                {pending && <Reveal className="mt-6"><LicensingNotice /></Reveal>}
                <Reveal delay={80} className="mt-6 space-y-4 text-lg leading-relaxed">
                  {(s.detailedDescription || s.shortDescription).split(/\n\s*\n/).map((p, k) => (<p key={k}>{p}</p>))}
                </Reveal>
                {s.highlights.length > 0 && (
                  <Reveal as="ul" delay={140} className="mt-7 grid gap-3 sm:grid-cols-2">
                    {s.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-3 text-[15px] font-medium text-charcoal">
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-aqua/20 text-aqua-ink"><Check className="size-4" strokeWidth={2.5} /></span>{h}
                      </li>
                    ))}
                  </Reveal>
                )}
                <Reveal delay={200} className="mt-9 flex flex-col gap-3 sm:flex-row">
                  {pending ? (
                    <Link href={`/contact?service=${s.slug}#request`} className="btn-primary"><Info className="size-4" />{s.ctaLabel || "Request Information"}</Link>
                  ) : (
                    <>
                      <Link href={`/contact?service=${s.slug}&type=quote#request`} className="btn-primary">{s.ctaLabel || "Request a Quote"}<ArrowRight className="size-4" /></Link>
                      {s.bookable && settings.bookingEnabled && <BookButton className="btn-outline" service={s.slug}>Book Online</BookButton>}
                    </>
                  )}
                </Reveal>
              </div>
            </div>
          </section>
        );
      })}

      <section className="py-20 sm:py-24" aria-labelledby="pricing">
        <div className="container-x">
          <div className="card mx-auto max-w-4xl p-8 text-center sm:p-12">
            <SectionHeading id="pricing" eyebrow="Pricing" title={pageStr(c, "pricingHeading")} text={pageStr(c, "pricingText")} center />
            <Reveal delay={120} className="mt-8"><Link href="/contact?type=quote#request" className="btn-primary px-8">{pageStr(c, "pricingCta")}<ArrowRight className="size-4" /></Link></Reveal>
          </div>
        </div>
      </section>

      <CtaBanner heading="Not Sure Which Service You Need?" text="Tell us a little about your situation and our team will help you find the right support." primary="Contact Us" primaryHref="/contact" />
    </>
  );
}
