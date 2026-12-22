import { BadgeCheck, Droplets, IdCard, ShieldCheck, Thermometer } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

const ICONS = [ShieldCheck, Droplets, Thermometer, IdCard];

export function Certifications({ items, dark = true }: { items: string[]; dark?: boolean }) {
  return (
    <div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((c, i) => {
          const Icon = ICONS[i] ?? BadgeCheck;
          return (
            <Reveal as="li" key={c} delay={i * 80} className={`group flex items-start gap-4 rounded-2xl border p-5 transition duration-300 hover:-translate-y-0.5 ${dark ? "border-white/10 bg-white/[0.04] hover:border-aqua/60" : "border-charcoal/10 bg-white hover:border-aqua"}`}>
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-aqua/15 text-aqua transition group-hover:bg-aqua group-hover:text-charcoal">
                <Icon className="size-6" strokeWidth={1.75} />
              </span>
              <span className={`pt-1 font-display text-base font-bold leading-snug ${dark ? "text-white" : "text-charcoal"}`}>{c}</span>
            </Reveal>
          );
        })}
      </ul>
      <p className={`mt-5 text-sm ${dark ? "text-white/60" : ""}`}>
        Certifications and training as reported by our driver. These are individual credentials, not company-wide healthcare accreditation or a guarantee of regulatory compliance.
      </p>
    </div>
  );
}
