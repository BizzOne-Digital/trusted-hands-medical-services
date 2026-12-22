import { createHash } from "node:crypto";
import { connectDB } from "@/lib/db/connect";
import { HttpError, fail, handle, ok, requireAdminApi } from "@/lib/api";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  ALLOWED_IMAGE_TYPES, CHUNK_BYTES, MAX_UPLOAD_BYTES, detectImageType, imageDimensions, isUploadFolder, uniqueFilename, uploadUrl,
} from "@/lib/uploads";
import { StoredUpload, type UploadFolder } from "@/models/StoredUpload";
import { UploadChunk } from "@/models/UploadChunk";

const MAX_CHUNKS = Math.ceil(MAX_UPLOAD_BYTES / CHUNK_BYTES);

/**
 * POST /api/upload — multipart/form-data
 *  Single request:  file, folder
 *  Chunked (files above ~3 MB, to stay under Vercel's 4.5 MB request limit):
 *    file (the chunk), folder, uploadId, chunkIndex, totalChunks, totalSize, originalName
 * The final chunk assembles, validates, and stores the image as a Buffer in MongoDB.
 */
export const POST = handle(async (req: Request) => {
  const admin = await requireAdminApi(req);
  await connectDB();
  if (!(await rateLimit("upload", `${admin.userId}:${clientIp(req)}`, 120, 3600)).ok) return fail("Upload limit reached. Try again later.", 429);

  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_UPLOAD_BYTES + 64 * 1024) return fail("File is larger than 8 MB", 413);
  if (!(req.headers.get("content-type") ?? "").includes("multipart/form-data")) return fail("Expected multipart/form-data", 415);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid upload request", 400);
  }
  const folder = form.get("folder");
  const file = form.get("file");
  if (!isUploadFolder(folder)) return fail("Invalid folder. Allowed: products, gallery, pages, misc", 400);
  if (!(file instanceof Blob) || file.size === 0) return fail("No file provided", 400);

  const uploadId = form.get("uploadId");
  if (uploadId == null) {
    const name = file instanceof File ? file.name : "image";
    return store(Buffer.from(await file.arrayBuffer()), folder, name, file.type);
  }

  // ---------- chunked mode ----------
  if (typeof uploadId !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(uploadId)) return fail("Invalid upload id", 400);
  const index = Number(form.get("chunkIndex"));
  const total = Number(form.get("totalChunks"));
  const totalSize = Number(form.get("totalSize"));
  const originalName = String(form.get("originalName") ?? "image").slice(0, 200);
  if (!Number.isInteger(total) || total < 1 || total > MAX_CHUNKS) return fail("File is larger than 8 MB", 413);
  if (!Number.isInteger(index) || index < 0 || index >= total) return fail("Invalid chunk index", 400);
  if (!Number.isFinite(totalSize) || totalSize < 1 || totalSize > MAX_UPLOAD_BYTES) return fail("File is larger than 8 MB", 413);
  if (file.size > CHUNK_BYTES) return fail("Chunk too large", 413);

  // Scope chunk keys to the session so one admin's upload can never be mixed with another's.
  const key = createHash("sha256").update(`${admin.sessionId}:${uploadId}`).digest("hex");
  const data = Buffer.from(await file.arrayBuffer());
  if (index === 0 && !detectImageType(data)) return fail("Unsupported file type. Upload a JPG, PNG, WebP, GIF, or AVIF image.", 415);

  await UploadChunk.updateOne(
    { uploadId: key, index },
    { $set: { data, expiresAt: new Date(Date.now() + 30 * 60_000) } },
    { upsert: true },
  );
  if (index < total - 1) return ok({ received: index + 1, total });

  const chunks = await UploadChunk.find({ uploadId: key }).sort({ index: 1 }).lean();
  if (chunks.length !== total || chunks.some((c, i) => c.index !== i)) {
    return fail("Upload incomplete. Please try again.", 409);
  }
  const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c.data.buffer ?? c.data)));
  await UploadChunk.deleteMany({ uploadId: key });
  if (buffer.length !== totalSize) return fail("Upload size mismatch. Please try again.", 400);
  return store(buffer, folder, originalName, file.type);
});

async function store(buffer: Buffer, folder: UploadFolder, originalName: string, declaredType: string) {
  if (buffer.length > MAX_UPLOAD_BYTES) throw new HttpError(413, "File is larger than 8 MB");
  const mime = detectImageType(buffer);
  if (!mime) throw new HttpError(415, "Unsupported file type. Upload a JPG, PNG, WebP, GIF, or AVIF image.");
  // Declared type must agree with the real signature (prevents disguised files).
  if (declaredType && declaredType !== "application/octet-stream" && declaredType !== mime && !(declaredType === "image/jpg" && mime === "image/jpeg"))
    throw new HttpError(415, "File content does not match its type");
  if (!(mime in ALLOWED_IMAGE_TYPES)) throw new HttpError(415, "Unsupported file type");

  const filename = uniqueFilename(originalName, mime);
  const dims = imageDimensions(buffer, mime);
  await StoredUpload.create({ folder, filename, originalName: originalName.slice(0, 200), mimeType: mime, size: buffer.length, data: buffer, ...dims });
  return ok({ url: uploadUrl(folder, filename), filename, size: buffer.length, folder }, 201);
}
