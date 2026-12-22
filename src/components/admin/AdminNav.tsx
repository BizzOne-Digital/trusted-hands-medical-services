"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarCheck, ExternalLink, FileText, Images, Inbox, LayoutDashboard, LogOut, Menu, MessageSquareQuote, Settings, Stethoscope, X } from "lucide-react";
import { LogoMark } from "@/components/shared/LogoMark";
import { useAdmin } from "./AdminProvider";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/admin/inquiries", label: "Inquiries", icon: Inbox },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/services", label: "Services", icon: Stethoscope },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/media", label: "Media", icon: Images },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav({ email, badges }: { email: string; badges: Record<string, number> }) {
  const pathname = usePathname();
  const router = useRouter();
  const { api, toast } = useAdmin();
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) { setLastPath(pathname); setOpen(false); }

  const logout = async () => {
    const res = await api("POST", "/api/auth/logout");
    if (!res.ok) return toast("error", res.error);
    router.replace("/admin/login");
    router.refresh();
  };

  const nav = (
    <nav aria-label="Admin" className="flex h-full flex-col">
      <Link href="/admin" className="flex items-center gap-3 px-5 py-6">
        <LogoMark className="size-10" handColor="#fff" />
        <span className="leading-tight"><span className="block font-display font-extrabold text-white">Trusted Hands</span><span className="text-xs text-white/60">Admin dashboard</span></span>
      </Link>
      <ul className="flex-1 space-y-1 px-3">
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          const badge = badges[href];
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? "bg-aqua text-charcoal" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                <Icon className="size-5" />{label}
                {badge ? <span className={`ml-auto rounded-full px-2 py-0.5 text-xs ${active ? "bg-charcoal text-white" : "bg-aqua text-charcoal"}`}>{badge}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
      <div className="space-y-1 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noopener" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white"><ExternalLink className="size-5" />View website</a>
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/75 hover:bg-white/10 hover:text-white"><LogOut className="size-5" />Sign out</button>
        <p className="truncate px-3 pt-2 text-xs text-white/40">{email}</p>
      </div>
    </nav>
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-charcoal lg:block">{nav}</aside>
      <div className="sticky top-0 z-30 flex h-16 items-center justify-between bg-charcoal px-4 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2 font-display font-extrabold text-white"><LogoMark className="size-8" handColor="#fff" />Admin</Link>
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="grid size-10 place-items-center rounded-lg text-white"><Menu className="size-6" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 animate-fade-in bg-charcoal/60" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-fade-in bg-charcoal">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-5 right-3 grid size-10 place-items-center rounded-lg text-white"><X className="size-5" /></button>
            {nav}
          </div>
        </div>
      )}
    </>
  );
}
