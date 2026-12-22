import { revalidateTag } from "next/cache";

export const TAGS = {
  settings: "settings",
  services: "services",
  testimonials: "testimonials",
  page: (slug: string) => `page:${slug}`,
  pages: "pages",
} as const;

/** Expire immediately so admins never see stale public content after saving. */
export function invalidate(...tags: string[]) {
  for (const tag of tags) revalidateTag(tag, { expire: 0 });
}
