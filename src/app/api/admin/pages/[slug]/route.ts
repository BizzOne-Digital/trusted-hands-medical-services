import { connectDB } from "@/lib/db/connect";
import { HttpError, handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminPageSchema } from "@/lib/validation/schemas";
import { isSafeUrl } from "@/lib/validation/sanitize";
import { PAGE_FIELDS } from "@/lib/content/page-fields";
import { PAGE_SLUGS, Page, type PageSlug } from "@/models/Page";
import { TAGS, invalidate } from "@/lib/cache/tags";
import { cleanupReplacedUploads, collectUrls } from "@/lib/media-references";

export const PUT = handle(async (req: Request, { params }: { params: Promise<{ slug: string }> }) => {
  await requireAdminApi(req);
  const slug = (await params).slug as PageSlug;
  if (!PAGE_SLUGS.includes(slug)) throw new HttpError(404, "Page not found");
  const input = parseWith(adminPageSchema, await readJson(req));

  // Only keep known fields, with the right shape for each.
  const fields = PAGE_FIELDS[slug];
  const content: Record<string, string | string[]> = {};
  for (const f of fields) {
    const v = input.content[f.key];
    if (v === undefined) continue;
    if (f.type === "list") content[f.key] = (Array.isArray(v) ? v : v.split("\n")).map((s) => s.trim()).filter(Boolean);
    else {
      const s = Array.isArray(v) ? v.join("\n") : v;
      if (f.type === "image" && !isSafeUrl(s)) throw new HttpError(422, "Invalid image URL", { fields: { [`content.${f.key}`]: "Invalid image URL" } });
      content[f.key] = s;
    }
  }

  await connectDB();
  const before = await Page.findOne({ slug }).select("content").lean();
  await Page.updateOne({ slug }, { $set: { seoTitle: input.seoTitle, seoDescription: input.seoDescription, content } }, { upsert: true });
  invalidate(TAGS.page(slug));
  await cleanupReplacedUploads(collectUrls((before?.content as Record<string, unknown>) ?? {}), collectUrls(content));
  return ok({});
});
