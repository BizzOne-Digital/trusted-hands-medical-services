import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-[15px]">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800", new: "bg-amber-100 text-amber-800",
  confirmed: "bg-aqua/20 text-aqua-ink", in_progress: "bg-sky-100 text-sky-800", approved: "bg-aqua/20 text-aqua-ink",
  completed: "bg-emerald-100 text-emerald-800", resolved: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-gray-200 text-gray-700", archived: "bg-gray-200 text-gray-700", rejected: "bg-red-100 text-red-700",
  sent: "bg-emerald-100 text-emerald-800", failed: "bg-red-100 text-red-700", skipped: "bg-gray-200 text-gray-700",
};
export function StatusBadge({ status }: { status: string }) {
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${STATUS_STYLES[status] ?? "bg-gray-100 text-gray-700"}`}>{status.replace("_", " ")}</span>;
}

export function Pagination({ page, pages, makeHref }: { page: number; pages: number; makeHref: (p: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-6 flex items-center justify-between text-sm">
      <span>Page {page} of {pages}</span>
      <div className="flex gap-2">
        {page > 1 ? <Link className="btn-outline min-h-9 px-3 text-sm" href={makeHref(page - 1)}>Previous</Link> : null}
        {page < pages ? <Link className="btn-outline min-h-9 px-3 text-sm" href={makeHref(page + 1)}>Next</Link> : null}
      </div>
    </nav>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-charcoal/10 bg-white p-10 text-center">
      <p className="font-display text-lg font-bold text-charcoal">{title}</p>
      <p className="mt-1 text-sm">{text}</p>
    </div>
  );
}

export function FilterBar({ children }: { children: ReactNode }) {
  return <form className="mb-5 flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-(--shadow-card) sm:flex-row sm:items-end" role="search">{children}</form>;
}

export const fmtDateTime = (d?: string | Date | null) => (d ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d)) : "—");
export const fmtDate = (d?: string | Date | null) => (d ? new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(d)) : "—");

export function buildHref(base: string, params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) sp.set(k, String(v));
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}
