import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export function CtaBanner({ heading, text, primary, primaryHref = "/contact?type=quote#request", secondary, secondaryHref = "/contact" }: { heading: string; text: string; primary: string; primaryHref?: string; secondary?: string; secondaryHref?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-aqua">
      <svg className="absolute -top-28 -left-20 -z-10 size-96 text-white/20" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88" fill="none" stroke="currentColor" strokeWidth="14" /></svg>
      <svg className="absolute -right-10 -bottom-40 -z-10 size-[30rem] text-charcoal/10" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="22" /></svg>
      <div className="container-x py-16 sm:py-20">
        <Reveal className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold text-balance text-charcoal sm:text-4xl">{heading}</h2>
            <p className="mt-4 text-lg text-charcoal/80">{text}</p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link href={primaryHref} className="btn-dark px-8">{primary}<ArrowRight className="size-4" /></Link>
            {secondary && <Link href={secondaryHref} className="btn border-2 border-charcoal px-8 text-charcoal hover:bg-charcoal hover:text-white">{secondary}</Link>}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
