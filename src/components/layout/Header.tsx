"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/shared/LogoMark";
import { BookButton } from "@/components/shared/BookingProvider";
import { NAV } from "./nav";

export function Header({ name, logo, phone, tel }: { name: string; logo: string; phone: string; tel: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the mobile menu after navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) { setLastPath(pathname); setOpen(false); }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className={`sticky top-0 z-40 bg-white/95 backdrop-blur transition-shadow duration-300 ${scrolled ? "shadow-[0_6px_24px_-12px_rgb(16_23_25/0.25)]" : ""}`}>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-charcoal focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
      <div className="container-x flex h-[84px] items-center justify-between gap-6 lg:h-[108px]">
        <Link href="/" className="shrink-0 rounded-lg" aria-label={`${name} home`}>
          <Logo name={name} src={logo} />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`group relative block rounded-lg px-3 py-2 text-[15px] whitespace-nowrap xl:px-4 font-semibold transition-colors ${isActive(item.href) ? "text-aqua-ink" : "text-charcoal hover:text-aqua-ink"}`}
                >
                  {item.label}
                  <span className={`absolute inset-x-3 -bottom-0.5 xl:inset-x-4 h-[3px] origin-left rounded-full bg-aqua transition-transform duration-300 ${isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <BookButton>Book Online</BookButton>
        </div>
        <button
          type="button"
          className="grid size-12 place-items-center rounded-xl text-charcoal transition hover:bg-mist lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {/* Mobile navigation */}
      <div id="mobile-nav" className={`fixed inset-x-0 top-[84px] bottom-0 z-40 lg:hidden ${open ? "visible" : "invisible"}`} aria-hidden={!open}>
        <div className={`absolute inset-0 bg-charcoal/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
        <nav aria-label="Mobile" className={`relative max-h-full overflow-y-auto border-t border-mist bg-white px-5 pt-4 pb-8 shadow-xl transition-transform duration-300 ease-out ${open ? "translate-y-0" : "-translate-y-4"}`}>
          <ul className="flex flex-col">
            {NAV.map((item, i) => (
              <li key={item.href} style={{ transitionDelay: open ? `${60 + i * 40}ms` : "0ms" }} className={`transition-[opacity,transform] duration-300 ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}>
                <Link
                  href={item.href}
                  tabIndex={open ? 0 : -1}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between border-b border-mist py-4 font-display text-lg font-bold ${isActive(item.href) ? "text-aqua-ink" : "text-charcoal"}`}
                >
                  {item.label}
                  {isActive(item.href) && <span className="size-2 rounded-full bg-aqua" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 grid gap-3">
            <BookButton className="btn-primary w-full">Book Online</BookButton>
            <a href={tel} tabIndex={open ? 0 : -1} className="btn-outline w-full"><Phone className="size-4" />{phone}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
