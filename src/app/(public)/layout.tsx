import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BookingProvider } from "@/components/shared/BookingProvider";
import { getServices, getSettings } from "@/lib/data/public";
import { absoluteUrl, telHref } from "@/lib/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const bookable = services.map(({ slug, title, bookable, licensingStatus }) => ({ slug, title, bookable, licensingStatus }));
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.businessName,
    url: absoluteUrl("/"),
    logo: absoluteUrl("/favicon/icon-512.png"),
    ...(settings.email ? { email: settings.email } : {}),
    ...(settings.phone ? { telephone: settings.phone } : {}),
    ...(settings.socialLinks.length ? { sameAs: settings.socialLinks.map((s) => s.url) } : {}),
  };
  return (
    <BookingProvider services={bookable} bookingEnabled={settings.bookingEnabled} bookingNotice={settings.bookingNotice}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }} />
      <Header name={settings.businessName} logo={settings.logo} phone={settings.phone} tel={telHref(settings.phone)} />
      <main id="main" className="flex-1">{children}</main>
      <Footer settings={settings} services={services} />
    </BookingProvider>
  );
}
