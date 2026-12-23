/* eslint-disable @next/next/no-img-element */
const LEGACY = new Set(["", "/logo/logo.svg", "/logo/logo-dark.svg"]);

/** Icon-only brand mark (admin sidebar, login): the heart-and-hand symbol from the client's logo. */
export function LogoMark({ className }: { className?: string; handColor?: string }) {
  return <img src="/favicon/icon-512.png" alt="" aria-hidden="true" className={`rounded-xl bg-white object-contain p-0.5 ${className ?? ""}`} />;
}

/** Client logo (light/dark). Replaceable in Admin → Settings; old default paths map to the current files. */
export function Logo({ variant = "light", src, name }: { variant?: "light" | "dark"; src?: string; name: string }) {
  const fallback = variant === "dark" ? "/logo/logo-dark.png" : "/logo/logo.png";
  const url = !src || LEGACY.has(src) ? fallback : src;
  return <img src={url} alt={name} width={580} height={275} className="h-[68px] w-auto max-w-none object-contain lg:h-[92px]" />;
}
