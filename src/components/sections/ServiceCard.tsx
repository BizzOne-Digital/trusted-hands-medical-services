import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartImage } from "@/components/shared/SmartImage";
import { LicensingBadge } from "./LicensingNotice";
import type { PublicService } from "@/types";

export function ServiceCard({ service }: { service: PublicService }) {
  const pending = service.licensingStatus === "pending";
  const href = pending ? `/contact?service=${service.slug}#request` : `/services#${service.slug}`;
  const cta = pending ? "Request Information" : "Learn More";
  return (
    <article className="group card flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-(--shadow-lift)">
      <div className="relative aspect-[4/3] overflow-hidden bg-mist">
        <SmartImage src={service.image} alt={service.imageAlt || service.title} fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition duration-700 ease-out group-hover:scale-[1.05]" />
        {pending && <div className="absolute top-4 left-4"><LicensingBadge /></div>}
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <h3 className="text-xl font-extrabold sm:text-[22px]">{service.title}</h3>
        {pending && <p className="mt-1 text-sm font-semibold text-aqua-ink">Licensing Pending</p>}
        <p className="mt-3 flex-1 text-[15px] leading-relaxed">{service.shortDescription}</p>
        <Link href={href} className="mt-6 inline-flex items-center justify-between gap-3 font-semibold text-charcoal">
          <span className="transition group-hover:text-aqua-ink">{cta}</span>
          <span className="grid size-10 place-items-center rounded-full bg-aqua text-charcoal transition duration-300 group-hover:translate-x-1 group-hover:bg-aqua-dark group-hover:text-white">
            <ArrowRight className="size-5" />
          </span>
          <span className="sr-only">: {service.title}</span>
        </Link>
      </div>
    </article>
  );
}
