import { connectDB } from "@/lib/db/connect";
import { handle, ok, parseWith, readJson, requireAdminApi } from "@/lib/api";
import { adminSettingsSchema } from "@/lib/validation/schemas";
import { SiteSettings } from "@/models/SiteSettings";
import { TAGS, invalidate } from "@/lib/cache/tags";
import { cleanupReplacedUploads, collectUrls } from "@/lib/media-references";

export const PUT = handle(async (req: Request) => {
  await requireAdminApi(req);
  const input = parseWith(adminSettingsSchema, await readJson(req));
  await connectDB();
  const before = await SiteSettings.findOne({ key: "global" }).select("logo logoDark favicon ogImage").lean();
  await SiteSettings.updateOne({ key: "global" }, { $set: input }, { upsert: true, runValidators: true });
  invalidate(TAGS.settings, TAGS.services);
  await cleanupReplacedUploads(collectUrls((before ?? {}) as Record<string, unknown>), collectUrls(input));
  return ok({});
});
