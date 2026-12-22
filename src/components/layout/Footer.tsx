import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, Phone } from "lucide-react";
import { Logo } from "@/components/shared/LogoMark";
import { BookButton } from "@/components/shared/BookingProvider";
import { telHref } from "@/lib/site";
import type { Settings } from "@/lib/content/defaults";
import type { PublicService } from "@/types";
import { NAV } from "./nav";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer({ settings, services }: { settings: Settings; services: PublicService[] }) {
  return (
    <footer className="relative overflow-hidden bg-charcoal text-white/75">
      <div aria-hidden className="pointer-events-none absolute -top-40 -right-40 size-[28rem] rounded-full border-[28px] border-aqua/10" />
      <div className="container-x relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr_1.2fr] lg:py-20">
        <div>
          <Link href="/" aria-label={`${settings.businessName} home`} className="inline-block rounded-lg">
            <Logo variant="dark" name={settings.businessName} src={settings.logoDark} />
          </Link>
          <p className="mt-6 max-w-sm text-[15px] leading-relaxed">{settings.footerText}</p>
          <div className="mt-7"><BookButton>Book Online</BookButton></div>
        </div>
        <nav aria-label="Footer">
          <h2 className="font-display text-base font-bold text-white">Quick Links</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {NAV.map((n) => (<li key={n.href}><Link className="transition hover:text-aqua" href={n.href}>{n.label}</Link></li>))}
          </ul>
        </nav>
        <div>
          <h2 className="font-display text-base font-bold text-white">Services</h2>
          <ul className="mt-5 space-y-3 text-[15px]">
            {services.map((s) => (
              <li key={s.slug}>
                <Link className="transition hover:text-aqua" href={`/services#${s.slug}`}>{s.title}</Link>
                {s.licensingStatus === "pending" && <span className="ml-2 text-xs text-aqua">(Licensing pending)</span>}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-base font-bold text-white">Contact</h2>
          <ul className="mt-5 space-y-4 text-[15px]">
            {settings.phone && (
              <li><a href={telHref(settings.phone)} className="flex items-center gap-3 transition hover:text-aqua"><Phone className="size-5 text-aqua" />{settings.phone}</a></li>
            )}
            {settings.email && (
              <li><a href={`mailto:${settings.email}`} className="flex items-center gap-3 break-all transition hover:text-aqua"><Mail className="size-5 shrink-0 text-aqua" />{settings.email}</a></li>
            )}
            {settings.businessHours && <li className="whitespace-pre-line">{settings.businessHours}</li>}
          </ul>
          {settings.socialLinks.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-3">
              {settings.socialLinks.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/15 px-3 py-1.5 text-sm transition hover:border-aqua hover:text-aqua">{s.label}</a></li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; <CopyrightYear /> {settings.businessName}. All rights reserved.</p>
          <p className="text-white/50">Non-medical home care licensing is pending.</p>
        </div>
      </div>
    </footer>
  );
}
