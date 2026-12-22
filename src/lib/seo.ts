import type { Metadata } from "next";
import { getPage, getSettings } from "@/lib/data/public";
import { absoluteUrl } from "@/lib/site";
import type { PageSlug } from "@/models/Page";

const PATHS: Record<PageSlug, string> = { home: "/", about: "/about", services: "/services", testimonials: "/testimonials", contact: "/contact" };

export async function pageMetadata(slug: PageSlug, image?: string): Promise<Metadata> {
  const [page, settings] = await Promise.all([getPage(slug), getSettings()]);
  const title = page.seoTitle || settings.seoTitle;
  const description = page.seoDescription || settings.seoDescription;
  const og = absoluteUrl(image || (typeof page.content.heroImage === "string" ? page.content.heroImage : "") || settings.ogImage);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: PATHS[slug] },
    openGraph: { type: "website", url: PATHS[slug], title, description, siteName: settings.businessName, images: [{ url: og, alt: settings.businessName }], locale: "en_US" },
    twitter: { card: "summary_large_image", title, description, images: [og] },
  };
}
