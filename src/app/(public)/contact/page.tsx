import { Suspense } from "react";
import { CalendarCheck, Mail, Phone } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { LicensingNotice } from "@/components/sections/LicensingNotice";
import { InquiryForm } from "@/components/forms/InquiryForm";
import { BookingForm } from "@/components/forms/BookingForm";
import { Reveal } from "@/components/shared/Reveal";
import { SmartImage } from "@/components/shared/SmartImage";
import { getPage, getServices, getSettings } from "@/lib/data/public";
import { pageStr } from "@/lib/content/page-fields";
import { telHref } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [{ content: c }, settings, services] = await Promise.all([getPage("contact"), getSettings(), getServices()]);
  const bookable = services.map(({ slug, title, bookable, licensingStatus }) => ({ slug, title, bookable, licensingStatus }));
  return (
    <>
      <PageHero eyebrow="Get in touch" heading={pageStr(c, "heroHeading")} text={pageStr(c, "heroText")} image={pageStr(c, "heroImage")} alt="Support team member wearing a headset at a computer" />

      <section className="relative z-10 -mt-10 pb-4">
        <div className="container-x grid gap-4 sm:grid-cols-2">
          {settings.phone && (
            <Reveal className="min-w-0"><a href={telHref(settings.phone)} className="group card flex items-center gap-5 p-6 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift)">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-aqua text-charcoal"><Phone className="size-6" /></span>
              <span><span className="block text-sm font-semibold tracking-wide uppercase">Call us</span><span className="mt-0.5 block font-display text-xl font-bold text-charcoal group-hover:text-aqua-ink">{settings.phone}</span></span>
            </a></Reveal>
          )}
          {settings.email && (
            <Reveal delay={80} className="min-w-0"><a href={`mailto:${settings.email}`} className="group card flex items-center gap-5 p-6 transition hover:-translate-y-0.5 hover:shadow-(--shadow-lift)">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-charcoal text-aqua"><Mail className="size-6" /></span>
              <span className="min-w-0"><span className="block text-sm font-semibold tracking-wide uppercase">Email us</span><span className="mt-0.5 block truncate font-display text-xl font-bold text-charcoal group-hover:text-aqua-ink">{settings.email}</span></span>
            </a></Reveal>
          )}
        </div>
      </section>

      <section id="request" className="scroll-mt-28 py-16 sm:py-20" aria-labelledby="request-heading">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading id="request-heading" eyebrow="Service request & quotes" title={pageStr(c, "formHeading")} text={pageStr(c, "formText")} />
            <Reveal delay={80} className="mt-8"><LicensingNotice /></Reveal>
            <Reveal delay={120} className="relative mt-8 hidden aspect-[4/3] overflow-hidden rounded-[1.6rem] lg:block">
              <SmartImage src={pageStr(c, "sideImage")} alt="Team member on the phone at a desk with a laptop" fill sizes="40vw" className="object-cover" />
            </Reveal>
          </div>
          <Reveal className="card p-6 sm:p-9">
            <Suspense fallback={<div className="h-[640px] animate-pulse rounded-xl bg-mist" />}>
              <InquiryForm />
            </Suspense>
          </Reveal>
        </div>
      </section>

      <section id="book" className="scroll-mt-28 bg-mist py-16 sm:py-20" aria-labelledby="book-heading">
        <div className="container-x grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <SectionHeading id="book-heading" eyebrow="Online booking" title={pageStr(c, "bookingHeading")} text={pageStr(c, "bookingText")} />
            <Reveal delay={80} className="mt-8 flex items-start gap-4 rounded-2xl bg-white p-5 shadow-(--shadow-card)">
              <CalendarCheck className="mt-0.5 size-6 shrink-0 text-aqua-ink" />
              <p className="text-[15px]">Bookings are requests. Nothing is confirmed until our team contacts you. No payment is collected online.</p>
            </Reveal>
          </div>
          <Reveal className="card p-6 sm:p-9">
            <BookingForm services={bookable} bookingEnabled={settings.bookingEnabled} bookingNotice={settings.bookingNotice} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
