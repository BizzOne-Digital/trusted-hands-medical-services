import { connection } from "next/server";
import { connectDB } from "@/lib/db/connect";
import { handle, ok, requireAdminApi } from "@/lib/api";
import { escapeRegex } from "@/lib/validation/sanitize";
import { isUploadFolder, uploadUrl } from "@/lib/uploads";
import { StoredUpload } from "@/models/StoredUpload";

/** Lightweight media list for the image picker (never returns binary data). */
export const GET = handle(async (req: Request) => {
  await connection();
  await requireAdminApi(req);
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").slice(0, 80);
  const folder = url.searchParams.get("folder");
  const filter: Record<string, unknown> = {};
  if (q) filter.$or = [{ filename: { $regex: escapeRegex(q), $options: "i" } }, { originalName: { $regex: escapeRegex(q), $options: "i" } }];
  if (isUploadFolder(folder)) filter.folder = folder;
  await connectDB();
  const docs = await StoredUpload.find(filter).sort({ createdAt: -1 }).limit(60).select("folder filename originalName size width height createdAt").lean();
  return ok({ items: docs.map((d) => ({ id: String(d._id), url: uploadUrl(d.folder, d.filename), filename: d.filename, originalName: d.originalName, size: d.size, width: d.width, height: d.height })) });
});
