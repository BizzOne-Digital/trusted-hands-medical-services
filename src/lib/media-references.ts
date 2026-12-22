import { Page } from "@/models/Page";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";

export type MediaReference = { kind: "page" | "service" | "settings"; label: string };

const SETTINGS_IMAGE_FIELDS = ["logo", "logoDark", "favicon", "ogImage"] as const;

/** Finds every content document that references the given image URL. */
export async function findReferences(url: string): Promise<MediaReference[]> {
  const refs: MediaReference[] = [];
  const [services, settings, pages] = await Promise.all([
    Service.find({ image: url }).select("title").lean(),
    SiteSettings.findOne({ key: "global" }).select(SETTINGS_IMAGE_FIELDS.join(" ")).lean(),
    Page.find().select("slug content").lean(),
  ]);
  for (const s of services) refs.push({ kind: "service", label: `Service: ${s.title}` });
  if (settings) for (const f of SETTINGS_IMAGE_FIELDS) if (settings[f] === url) refs.push({ kind: "settings", label: `Settings: ${f}` });
  for (const p of pages) {
    for (const [k, v] of Object.entries((p.content as Record<string, unknown>) ?? {})) {
      if (v === url) refs.push({ kind: "page", label: `Page ${p.slug}: ${k}` });
    }
  }
  return refs;
}

/** Points every reference to `from` at `to`. Returns which public cache tags must be invalidated. */
export async function replaceReferences(from: string, to: string) {
  const tags = new Set<string>();
  const svc = await Service.updateMany({ image: from }, { $set: { image: to } });
  if (svc.modifiedCount) tags.add("services");
  const settings = await SiteSettings.findOne({ key: "global" });
  if (settings) {
    let changed = false;
    for (const f of SETTINGS_IMAGE_FIELDS) if (settings[f] === from) { settings.set(f, to); changed = true; }
    if (changed) { await settings.save(); tags.add("settings"); }
  }
  const pages = await Page.find();
  for (const p of pages) {
    const content = { ...((p.content as Record<string, unknown>) ?? {}) };
    let changed = false;
    for (const [k, v] of Object.entries(content)) if (v === from) { content[k] = to; changed = true; }
    if (changed) { p.set("content", content); p.markModified("content"); await p.save(); tags.add(`page:${p.slug}`); }
  }
  return [...tags];
}

/**
 * After a content document is saved, deletes uploads it no longer uses — but only when
 * nothing else references them. Never throws: a failed cleanup leaves an orphan, not broken content.
 */
export async function cleanupReplacedUploads(previousUrls: string[], currentUrls: string[]) {
  const { StoredUpload } = await import("@/models/StoredUpload");
  const { parseUploadUrl } = await import("@/lib/uploads");
  const current = new Set(currentUrls);
  for (const url of new Set(previousUrls)) {
    if (!url || current.has(url)) continue;
    const parsed = parseUploadUrl(url);
    if (!parsed) continue;
    try {
      if ((await findReferences(url)).length === 0) await StoredUpload.deleteOne(parsed);
    } catch (err) {
      console.error("[media] cleanup skipped:", err instanceof Error ? err.message : "unknown");
    }
  }
}

export function collectUrls(obj: Record<string, unknown>): string[] {
  return Object.values(obj).filter((v): v is string => typeof v === "string" && v.startsWith("/api/uploads/"));
}
