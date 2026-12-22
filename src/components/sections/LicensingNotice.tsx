import { ShieldAlert } from "lucide-react";

export function LicensingBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal/90 px-3 py-1.5 text-xs font-bold tracking-wide text-white uppercase shadow">
      <ShieldAlert className="size-3.5 text-aqua" /> Licensing pending
    </span>
  );
}

export function LicensingNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-aqua/40 bg-aqua-50 p-4 text-[15px] text-charcoal">
      <ShieldAlert className="mt-0.5 size-5 shrink-0 text-aqua-ink" />
      <div>
        <p className="font-bold">Licensing Pending</p>
        {!compact && <p className="mt-1">Non-medical home care is not yet available for booking. We are accepting information requests only and will contact you once the service is available. This service does not include medical treatment.</p>}
      </div>
    </div>
  );
}
