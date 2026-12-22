export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL || "https://trustedhandsmedicalservices.org";
  return raw.replace(/\/+$/, "");
}
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}
export function telHref(phone: string) {
  return `tel:+1${phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "")}`;
}
