import Link from "next/link";
import { ArrowRight, ClipboardList, HeartHandshake, LockKeyhole, MousePointerClick, PhoneCall, Send, Truck, UserCheck, Users } from "lucide-react";
import { HomeHero } from "@/components/sections/HomeHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { ServiceCard } from "@/components/sections/ServiceCard";
import { Certifications } from "@/components/sections/Certifications";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { TestimonialCard } from "@/components/sections/TestimonialCard";
import { Reveal } from "@/components/shared/Reveal";
import { SmartImage } from "@/components/shared/SmartImage";
import { BookButton } from "@/components/shared/BookingProvider";
import { getPage, getPublishedTestimonials, getServices } from "@/lib/data/public";
import { pageList, pageStr } from "@/lib/content/page-fields";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("home");

const WHY = [
  { icon: HeartHandshake, title: "Compassionate Approach", text: "We listen first and treat every person with patience, kindness, and respect." },
  { icon: UserCheck, title: "Professional Service", text: "Clear communication and careful follow-through on every request." },
  { icon: LockKeyhole, title: "Privacy-Conscious Handling", text: "We respect personal information and handle it responsibly." },
  { icon: Truck, title: "Responsible Medical Transportation", text: "Careful handling of medical supplies and healthcare-related materials." },
  { icon: Users, title: "Personalized Support", text: "Every situation is different. We tailor our support to your needs." },
  { icon: MousePointerClick, title: "Convenient Service Requests", text: "Book online or request a quote in minutes, from any device." },
];
const STEP_ICONS = [ClipboardList, Send, PhoneCall];

export default async function HomePage() {
  const [page, services, testimonials] = await Promise.all([getPage("home"), getServices(), getPublishedTestimonials(1, 3)]);
  const c = page.content;
  const steps = pageList(c, "steps").map((s) => { const [title, text] = s.split("|").map((x) => x.trim()); return { title, text }; });

  return (
    <>
      <HomeHero heading={pageStr(c, "heroHeading")} text={pageStr(c, "heroText")} primary={pageStr(c, "heroPrimaryCta")} secondary={pageStr(c, "heroSecondaryCta")} image={pageStr(c, "heroImage")} imageMobile={pageStr(c, "heroImageMobile")} />

      {/* Services overview */}
      <section className="bg-mist py-20 sm:py-24" aria-labelledby="services-heading">
        <div className="container-x">
          <SectionHeading id="services-heading" title={pageStr(c, "servicesHeading")} center />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (<Reveal key={s.slug} delay={i * 90} className="h-full"><ServiceCard service={s} /></Reveal>))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="relative overflow-hidden bg-charcoal py-20 sm:py-24" aria-labelledby="about-heading">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading id="about-heading" eyebrow="About us" title={pageStr(c, "aboutHeading")} text={pageStr(c, "aboutText")} dark />
            <Reveal delay={120} className="mt-8"><Link href="/about" className="btn-primary">{pageStr(c, "aboutCta")}<ArrowRight className="size-4" /></Link></Reveal>
          </div>
          <Reveal delay={100} className="relative">
            <div className="absolute -inset-3 -z-0 rounded-[2rem] border-[3px] border-aqua/70 sm:-inset-4" aria-hidden="true" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem]">
              <SmartImage src={pageStr(c, "aboutImage")} alt="Caregiver sharing a friendly activity with older adults" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why choose us */}
      <section className="py-20 sm:py-24" aria-labelledby="why-heading">
        <div className="container-x">
          <SectionHeading id="why-heading" eyebrow="Why choose us" title={pageStr(c, "whyHeading")} text={pageStr(c, "whyText")} center />
          <ul className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={(i % 3) * 80} className="group flex gap-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-aqua/30 text-aqua-ink transition duration-300 group-hover:border-aqua group-hover:bg-aqua group-hover:text-charcoal">
                  <Icon className="size-7 transition-transform duration-300 group-hover:scale-110" strokeWidth={1.6} />
                </span>
                <div>
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed">{text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Certifications */}
      <section className="relative overflow-hidden bg-charcoal py-20 sm:py-24" aria-labelledby="cert-heading">
        <svg className="absolute -top-32 -right-32 size-[30rem] text-aqua/10" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="85" fill="none" stroke="currentColor" strokeWidth="18" /></svg>
        <div className="container-x relative grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <SectionHeading id="cert-heading" eyebrow="Driver certifications" title={pageStr(c, "certHeading")} text={pageStr(c, "certText")} dark />
          <Certifications items={pageList(c, "certifications")} />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-mist py-20 sm:py-24" aria-labelledby="steps-heading">
        <div className="container-x">
          <SectionHeading id="steps-heading" eyebrow="Simple process" title={pageStr(c, "stepsHeading")} center />
          <div className="relative mt-14">
          <div className="absolute top-10 right-[16%] left-[16%] hidden h-0.5 bg-gradient-to-r from-aqua/0 via-aqua to-aqua/0 md:block" aria-hidden="true" />
          <ol className="relative grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => {
              const Icon = STEP_ICONS[i] ?? ClipboardList;
              return (
                <Reveal as="li" key={i} delay={i * 110} className="card relative p-7 text-center">
                  <span className="relative mx-auto grid size-20 place-items-center rounded-full bg-charcoal text-aqua ring-8 ring-mist">
                    <Icon className="size-8" strokeWidth={1.6} />
                    <span className="absolute -top-1 -right-1 grid size-8 place-items-center rounded-full bg-aqua font-display text-sm font-extrabold text-charcoal">{i + 1}</span>
                  </span>
                  <h3 className="mt-6 text-xl font-bold">{s.title}</h3>
                  {s.text && <p className="mt-2 text-[15px] leading-relaxed">{s.text}</p>}
                </Reveal>
              );
            })}
          </ol>
          </div>
          <div className="mt-12 text-center"><BookButton className="btn-primary px-8">Book Online</BookButton></div>
        </div>
      </section>

      {/* Testimonials preview (only real, approved reviews) */}
      {testimonials.items.length > 0 && (
        <section className="py-20 sm:py-24" aria-labelledby="testimonials-heading">
          <div className="container-x">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <SectionHeading id="testimonials-heading" eyebrow="Testimonials" title={pageStr(c, "testimonialsHeading")} />
              <Link href="/testimonials" className="btn-outline shrink-0">View all<ArrowRight className="size-4" /></Link>
            </div>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {testimonials.items.map((t, i) => (<Reveal key={t._id} delay={i * 90} className="h-full"><TestimonialCard t={t} /></Reveal>))}
            </div>
          </div>
        </section>
      )}

      <CtaBanner heading={pageStr(c, "ctaHeading")} text={pageStr(c, "ctaText")} primary={pageStr(c, "ctaPrimary")} secondary={pageStr(c, "ctaSecondary")} />
    </>
  );
}
