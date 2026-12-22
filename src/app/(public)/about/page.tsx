import { Compass, Eye, Handshake, Heart, Scale, ShieldCheck, Sparkles, Target } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { Certifications } from "@/components/sections/Certifications";
import { CtaBanner } from "@/components/sections/CtaBanner";
import { Reveal } from "@/components/shared/Reveal";
import { SmartImage } from "@/components/shared/SmartImage";
import { getPage } from "@/lib/data/public";
import { pageList, pageStr } from "@/lib/content/page-fields";
import { DRIVER_CERTIFICATIONS } from "@/lib/content/defaults";
import { pageMetadata } from "@/lib/seo";

export const generateMetadata = () => pageMetadata("about");
const VALUE_ICONS = [Heart, Scale, Handshake, ShieldCheck, Sparkles];

function Split({ title, text, image, alt, reverse = false, eyebrow, id }: { title: string; text: string; image: string; alt: string; reverse?: boolean; eyebrow?: string; id: string }) {
  return (
    <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
      <Reveal className={reverse ? "lg:order-2" : ""}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] shadow-(--shadow-lift)">
          <SmartImage src={image} alt={alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
        </div>
      </Reveal>
      <div>
        <SectionHeading id={id} eyebrow={eyebrow} title={title} />
        <Reveal delay={100} className="mt-6 space-y-4 text-lg leading-relaxed">
          {text.split(/\n\s*\n/).map((p, i) => (<p key={i}>{p}</p>))}
        </Reveal>
      </div>
    </div>
  );
}

export default async function AboutPage() {
  const { content: c } = await getPage("about");
  const values = pageList(c, "values").map((v) => { const [name, text] = v.split("|").map((s) => s.trim()); return { name, text }; });
  return (
    <>
      <PageHero eyebrow="About us" heading={pageStr(c, "heroHeading")} text={pageStr(c, "heroText")} image={pageStr(c, "heroImage")} alt="Caregiver smiling with an older adult at home" />

      <section className="py-20 sm:py-24" aria-labelledby="overview">
        <Split id="overview" eyebrow="Company overview" title={pageStr(c, "overviewHeading")} text={pageStr(c, "overviewText")} image={pageStr(c, "overviewImage")} alt="Two healthcare support professionals in scrubs talking together" />
      </section>

      <section className="bg-mist py-20 sm:py-24" aria-label="Mission and vision">
        <div className="container-x grid gap-6 md:grid-cols-2">
          {[{ icon: Target, title: "Our Mission", text: pageStr(c, "mission") }, { icon: Eye, title: "Our Vision", text: pageStr(c, "vision") }].map(({ icon: Icon, title, text }, i) => (
            <Reveal key={title} delay={i * 100} className={`relative overflow-hidden rounded-(--radius-card) p-8 sm:p-10 ${i === 0 ? "bg-charcoal text-white/80" : "card"}`}>
              <span className={`grid size-14 place-items-center rounded-2xl ${i === 0 ? "bg-aqua text-charcoal" : "bg-aqua/15 text-aqua-ink"}`}><Icon className="size-7" strokeWidth={1.7} /></span>
              <h2 className={`mt-6 text-2xl font-extrabold ${i === 0 ? "text-white" : ""}`}>{title}</h2>
              <p className="mt-3 text-lg leading-relaxed">{text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="values">
        <div className="container-x">
          <SectionHeading id="values" eyebrow="What guides us" title={pageStr(c, "valuesHeading")} center />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {values.map((v, i) => {
              const Icon = VALUE_ICONS[i] ?? Compass;
              return (
                <Reveal as="li" key={v.name} delay={i * 70} className="group card p-6 text-center transition duration-300 hover:-translate-y-1 hover:shadow-(--shadow-lift)">
                  <span className="mx-auto grid size-14 place-items-center rounded-full border-2 border-aqua/40 text-aqua-ink transition group-hover:bg-aqua group-hover:text-charcoal"><Icon className="size-6" strokeWidth={1.7} /></span>
                  <h3 className="mt-5 text-lg font-bold">{v.name}</h3>
                  {v.text && <p className="mt-2 text-sm leading-relaxed">{v.text}</p>}
                </Reveal>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="bg-charcoal py-20 sm:py-24" aria-labelledby="standards">
        <div className="container-x grid gap-12 lg:grid-cols-2 lg:items-start">
          <div>
            <SectionHeading id="standards" eyebrow="Professional standards" title={pageStr(c, "standardsHeading")} text={pageStr(c, "standardsText")} dark />
            <Reveal delay={100} className="relative mt-10 aspect-[16/10] overflow-hidden rounded-[1.6rem]">
              <SmartImage src={pageStr(c, "standardsImage")} alt="Person putting on protective medical gloves" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
            </Reveal>
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-white">Driver Certifications &amp; Training</h3>
            <div className="mt-6"><Certifications items={DRIVER_CERTIFICATIONS} /></div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24" aria-labelledby="commitment">
        <Split id="commitment" reverse eyebrow="Our promise" title={pageStr(c, "commitmentHeading")} text={pageStr(c, "commitmentText")} image={pageStr(c, "commitmentImage")} alt="Caregiver helping older adults with a knitting activity" />
      </section>

      <CtaBanner heading={pageStr(c, "ctaHeading")} text={pageStr(c, "ctaText")} primary={pageStr(c, "ctaLabel")} primaryHref="/contact" />
    </>
  );
}
