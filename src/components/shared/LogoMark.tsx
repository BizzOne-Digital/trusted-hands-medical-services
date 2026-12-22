const HAND =
  "M43 91H31C29 80 22 73 15 65C6 54 4 38 8 25C9 22 14 22 15 27L20 46C21 51 24 55 28 58L36 65L25 46C22 41 27 37 31 41L45 57C49 62 51 69 51 76V91Z";

/** Icon-only mark (admin sidebar, login). Matches the client's logo artwork. */
export function LogoMark({ className, handColor = "currentColor" }: { className?: string; handColor?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true" focusable="false">
      <path fill="#00BDB8" d="M43 8h14v14h14v14H57v14H43V36H29V22h14z" />
      <path d={HAND} fill={handColor} transform="translate(1 0) scale(.88 1)" />
      <path d={HAND} fill={handColor} transform="translate(99 0) scale(-.88 1)" />
    </svg>
  );
}

/** Brand logo from the logo files (client artwork by default; replaceable in Admin → Settings). */
export function Logo({ variant = "light", src, name }: { variant?: "light" | "dark"; src?: string; name: string }) {
  const fallback = variant === "dark" ? "/logo/logo-dark.svg" : "/logo/logo.svg";
  const url = src || fallback;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={url} alt={name} width={455} height={110} className="h-14 w-auto max-w-none object-contain object-left sm:h-[72px]" />;
}
