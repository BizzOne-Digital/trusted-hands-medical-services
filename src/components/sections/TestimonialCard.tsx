import { Quote, Star } from "lucide-react";
import type { PublicTestimonial } from "@/types";

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  const date = t.publishedAt || t.createdAt;
  return (
    <figure className="card flex h-full flex-col p-7">
      <Quote className="size-8 text-aqua" aria-hidden="true" />
      {t.rating ? (
        <div className="mt-4 flex gap-0.5" role="img" aria-label={`Rated ${t.rating} out of 5`}>
          {[1, 2, 3, 4, 5].map((n) => (<Star key={n} className={`size-4 ${n <= (t.rating ?? 0) ? "fill-aqua text-aqua" : "text-charcoal/20"}`} aria-hidden="true" />))}
        </div>
      ) : null}
      <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-charcoal">&ldquo;{t.content}&rdquo;</blockquote>
      <figcaption className="mt-6 border-t border-mist pt-5">
        <p className="font-display font-bold text-charcoal">{t.name}</p>
        <p className="mt-0.5 text-sm">
          {t.service && <span>{t.service}</span>}
          {t.service && date && <span aria-hidden="true"> · </span>}
          {date && <time dateTime={date}>{new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date))}</time>}
        </p>
      </figcaption>
    </figure>
  );
}
