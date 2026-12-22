import { cacheLife, cacheTag } from "next/cache";
import { connectDB, isDbConfigured } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { DEFAULT_PAGES, DEFAULT_SERVICES, DEFAULT_SETTINGS, type Settings } from "@/lib/content/defaults";
import type { PageData } from "@/lib/content/page-fields";
import type { PageSlug } from "@/models/Page";
import { Page } from "@/models/Page";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";
import { Testimonial } from "@/models/Testimonial";
import { TAGS } from "@/lib/cache/tags";
import type { PublicService, PublicTestimonial } from "@/types";

function logDbFallback(scope: string, err: unknown) {
  if (isDbConfigured()) console.error(`[data] ${scope} fell back to defaults:`, err instanceof Error ? err.message : "unknown error");
}

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheTag(TAGS.settings);
  try {
    await connectDB();
    const doc = await SiteSettings.findOne({ key: "global" }).select("-_id -__v -key -createdAt -updatedAt").lean();
    cacheLife("days");
    return { ...DEFAULT_SETTINGS, ...(doc ? serialize<Partial<Settings>>(doc) : {}) };
  } catch (err) {
    logDbFallback("settings", err);
    cacheLife("minutes");
    return DEFAULT_SETTINGS;
  }
}

export async function getPage(slug: PageSlug): Promise<PageData> {
  "use cache";
  cacheTag(TAGS.page(slug), TAGS.pages);
  const base = DEFAULT_PAGES[slug];
  try {
    await connectDB();
    const doc = await Page.findOne({ slug }).select("seoTitle seoDescription content").lean();
    cacheLife("days");
    if (!doc) return base;
    const content = { ...base.content };
    for (const [k, v] of Object.entries((doc.content as Record<string, unknown>) ?? {})) {
      if (typeof v === "string" ? v.trim() !== "" : Array.isArray(v) && v.length > 0) content[k] = v as string | string[];
    }
    return {
      slug,
      seoTitle: doc.seoTitle || base.seoTitle,
      seoDescription: doc.seoDescription || base.seoDescription,
      content,
    };
  } catch (err) {
    logDbFallback(`page:${slug}`, err);
    cacheLife("minutes");
    return base;
  }
}

export async function getServices(): Promise<PublicService[]> {
  "use cache";
  cacheTag(TAGS.services);
  const fallback = DEFAULT_SERVICES.map((s) => ({ ...s, _id: s.slug }));
  try {
    await connectDB();
    const docs = await Service.find({ active: true })
      .sort({ order: 1, title: 1 })
      .select("title slug shortDescription detailedDescription highlights image imageAlt order ctaLabel licensingStatus bookingEnabled")
      .lean();
    cacheLife("days");
    if (!docs.length) return fallback.map(toPublicService);
    return serialize<PublicService[]>(docs).map(toPublicService);
  } catch (err) {
    logDbFallback("services", err);
    cacheLife("minutes");
    return fallback.map(toPublicService);
  }
}

function toPublicService(s: Omit<PublicService, "bookable">): PublicService {
  return { ...s, bookable: s.bookingEnabled && s.licensingStatus !== "pending" };
}

export async function getPublishedTestimonials(page = 1, perPage = 9) {
  "use cache";
  cacheTag(TAGS.testimonials);
  const empty = { items: [] as PublicTestimonial[], total: 0, page: 1, pages: 1 };
  try {
    await connectDB();
    const filter = { status: "approved" as const, published: true };
    const total = await Testimonial.countDocuments(filter);
    const pages = Math.max(1, Math.ceil(total / perPage));
    const current = Math.min(Math.max(1, page), pages);
    const docs = await Testimonial.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip((current - 1) * perPage)
      .limit(perPage)
      .select("name service rating content publishedAt createdAt")
      .lean();
    cacheLife("days");
    return { items: serialize<PublicTestimonial[]>(docs), total, page: current, pages };
  } catch (err) {
    logDbFallback("testimonials", err);
    cacheLife("minutes");
    return empty;
  }
}
