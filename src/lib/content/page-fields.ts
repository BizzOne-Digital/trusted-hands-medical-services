import type { PageSlug } from "@/models/Page";

export type FieldType = "text" | "textarea" | "image" | "list";
export type PageField = { key: string; label: string; type: FieldType; group: string; help?: string };
export type PageContent = Record<string, string | string[]>;
export type PageData = { slug: PageSlug; seoTitle: string; seoDescription: string; content: PageContent };

const f = (group: string, key: string, label: string, type: FieldType = "text", help?: string): PageField => ({ key, label, type, group, help });

export const PAGE_FIELDS: Record<PageSlug, PageField[]> = {
  home: [
    f("Hero", "heroHeading", "Hero heading"),
    f("Hero", "heroText", "Hero supporting text", "textarea"),
    f("Hero", "heroPrimaryCta", "Primary button label"),
    f("Hero", "heroSecondaryCta", "Secondary button label"),
    f("Hero", "heroImage", "Hero image (desktop, 2400×1200)", "image"),
    f("Hero", "heroImageMobile", "Hero image (mobile, 1080×1600)", "image"),
    f("Services", "servicesHeading", "Services heading"),
    f("About", "aboutHeading", "About heading"),
    f("About", "aboutText", "About text", "textarea"),
    f("About", "aboutImage", "About image", "image"),
    f("About", "aboutCta", "About button label"),
    f("Why choose us", "whyHeading", "Heading"),
    f("Why choose us", "whyText", "Intro text", "textarea"),
    f("Certifications", "certHeading", "Heading"),
    f("Certifications", "certText", "Intro text", "textarea"),
    f("Certifications", "certifications", "Certifications (one per line)", "list"),
    f("How it works", "stepsHeading", "Heading"),
    f("How it works", "steps", "Steps (one per line)", "list"),
    f("Testimonials", "testimonialsHeading", "Heading"),
    f("Final CTA", "ctaHeading", "Heading"),
    f("Final CTA", "ctaText", "Text", "textarea"),
    f("Final CTA", "ctaPrimary", "Primary button label"),
    f("Final CTA", "ctaSecondary", "Secondary button label"),
  ],
  about: [
    f("Hero", "heroHeading", "Hero heading"),
    f("Hero", "heroText", "Hero supporting text", "textarea"),
    f("Hero", "heroImage", "Hero image (1920×700)", "image"),
    f("Overview", "overviewHeading", "Overview heading"),
    f("Overview", "overviewText", "Overview text", "textarea"),
    f("Overview", "overviewImage", "Overview image", "image"),
    f("Mission & vision", "mission", "Mission", "textarea"),
    f("Mission & vision", "vision", "Vision", "textarea"),
    f("Core values", "valuesHeading", "Heading"),
    f("Core values", "values", "Values (one per line, format: Name | description)", "list"),
    f("Standards", "standardsHeading", "Heading"),
    f("Standards", "standardsText", "Text", "textarea"),
    f("Standards", "standardsImage", "Image", "image"),
    f("Commitment", "commitmentHeading", "Heading"),
    f("Commitment", "commitmentText", "Text", "textarea"),
    f("Commitment", "commitmentImage", "Image", "image"),
    f("CTA", "ctaHeading", "CTA heading"),
    f("CTA", "ctaText", "CTA text", "textarea"),
    f("CTA", "ctaLabel", "CTA button label"),
  ],
  services: [
    f("Hero", "heroHeading", "Hero heading"),
    f("Hero", "heroText", "Hero supporting text", "textarea"),
    f("Hero", "heroImage", "Hero image (1920×700)", "image"),
    f("Intro", "introText", "Intro text", "textarea"),
    f("Pricing", "pricingHeading", "Pricing heading"),
    f("Pricing", "pricingText", "Pricing text", "textarea"),
    f("Pricing", "pricingCta", "Pricing button label"),
  ],
  testimonials: [
    f("Hero", "heroHeading", "Hero heading"),
    f("Hero", "heroText", "Hero supporting text", "textarea"),
    f("Hero", "heroImage", "Hero image (1920×700)", "image"),
    f("Content", "emptyHeading", "Empty state heading"),
    f("Content", "emptyText", "Empty state text", "textarea"),
    f("Content", "formHeading", "Form heading"),
    f("Content", "formText", "Form intro text", "textarea"),
  ],
  contact: [
    f("Hero", "heroHeading", "Hero heading"),
    f("Hero", "heroText", "Hero supporting text", "textarea"),
    f("Hero", "heroImage", "Hero image (1920×700)", "image"),
    f("Content", "formHeading", "Service request heading"),
    f("Content", "formText", "Service request intro", "textarea"),
    f("Content", "bookingHeading", "Booking heading"),
    f("Content", "bookingText", "Booking intro", "textarea"),
    f("Content", "sideImage", "Contact image", "image"),
  ],
};

export function pageStr(c: PageContent, key: string): string {
  const v = c[key];
  return Array.isArray(v) ? v.join("\n") : (v ?? "");
}
export function pageList(c: PageContent, key: string): string[] {
  const v = c[key];
  if (Array.isArray(v)) return v.filter(Boolean);
  return (v ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
}
