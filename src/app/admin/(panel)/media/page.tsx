import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { escapeRegex } from "@/lib/validation/sanitize";
import { isUploadFolder, uploadUrl } from "@/lib/uploads";
import { StoredUpload, UPLOAD_FOLDERS } from "@/models/StoredUpload";
import { Page } from "@/models/Page";
import { Service } from "@/models/Service";
import { SiteSettings } from "@/models/SiteSettings";
import { EmptyState, FilterBar, PageHeader, Pagination, buildHref } from "@/components/admin/ui";
import { MediaLibrary, type MediaItem } from "@/components/admin/MediaLibrary";

export const metadata = { title: "Media" };
const PER_PAGE = 24;

export default async function MediaAdmin({ searchParams }: { searchParams: Promise<{ q?: string; folder?: string; page?: string }> }) {
  await requireAdminPage();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 80);
  const folder = isUploadFolder(sp.folder) ? sp.folder : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const filter: Record<string, unknown> = {};
  if (folder) filter.folder = folder;
  if (q) filter.$or = [{ filename: { $regex: escapeRegex(q), $options: "i" } }, { originalName: { $regex: escapeRegex(q), $options: "i" } }];
  await connectDB();
  const [total, docs, pages, services, settings] = await Promise.all([
    StoredUpload.countDocuments(filter),
    StoredUpload.find(filter).sort({ createdAt: -1 }).skip((page - 1) * PER_PAGE).limit(PER_PAGE).select("folder filename originalName mimeType size width height createdAt").lean(),
    Page.find().select("content").lean(),
    Service.find().select("image").lean(),
    SiteSettings.findOne({ key: "global" }).select("logo logoDark favicon ogImage").lean(),
  ]);
  // One pass over content documents to mark which images are in use.
  const used = new Set<string>();
  for (const p of pages) for (const v of Object.values((p.content as Record<string, unknown>) ?? {})) if (typeof v === "string") used.add(v);
  for (const s of services) if (s.image) used.add(s.image);
  if (settings) for (const k of ["logo", "logoDark", "favicon", "ogImage"] as const) if (settings[k]) used.add(settings[k]!);

  const items: MediaItem[] = docs.map((d) => {
    const url = uploadUrl(d.folder, d.filename);
    return { id: String(d._id), url, folder: d.folder, filename: d.filename, originalName: d.originalName ?? "", mimeType: d.mimeType, size: d.size, width: d.width ?? undefined, height: d.height ?? undefined, createdAt: d.createdAt.toISOString(), inUse: used.has(url) };
  });

  return (
    <>
      <PageHeader title="Media library" description="Images are stored in MongoDB and stay available after redeployment. Images in use cannot be deleted." />
      <FilterBar>
        <div className="flex-1"><label htmlFor="q" className="field-label">Search</label><input id="q" name="q" defaultValue={q} className="field" placeholder="Filename" /></div>
        <div><label htmlFor="folder" className="field-label">Folder</label><select id="folder" name="folder" defaultValue={folder} className="field"><option value="">All folders</option>{UPLOAD_FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}</select></div>
        <button className="btn-dark">Filter</button>
      </FilterBar>
      <MediaLibrary items={items} />
      {items.length === 0 && <div className="mt-6"><EmptyState title="No images found" text={q || folder ? "Try a different search." : "Upload your first image above."} /></div>}
      <Pagination page={page} pages={Math.max(1, Math.ceil(total / PER_PAGE))} makeHref={(p) => buildHref("/admin/media", { q, folder, page: p })} />
    </>
  );
}
