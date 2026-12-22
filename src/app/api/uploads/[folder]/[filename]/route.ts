import { connectDB } from "@/lib/db/connect";
import { FILENAME_RE, isUploadFolder } from "@/lib/uploads";
import { StoredUpload } from "@/models/StoredUpload";

const notFound = () => new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60", "Content-Type": "text/plain" } });

export async function GET(_req: Request, { params }: { params: Promise<{ folder: string; filename: string }> }) {
  const { folder, filename } = await params;
  // Strict whitelist validation also rejects traversal (.., /, \, %2e) and odd encodings.
  if (!isUploadFolder(folder) || typeof filename !== "string" || !FILENAME_RE.test(filename)) return notFound();
  try {
    await connectDB();
    const doc = await StoredUpload.findOne({ folder, filename }).select("+data mimeType size").lean();
    if (!doc?.data) return notFound();
    const raw = doc.data as unknown as { buffer?: ArrayBuffer } | Buffer;
    const body = Buffer.isBuffer(raw) ? raw : Buffer.from((raw as { buffer: ArrayBuffer }).buffer);
    return new Response(new Blob([new Uint8Array(body)], { type: doc.mimeType }), {
      status: 200,
      headers: {
        "Content-Type": doc.mimeType,
        "Content-Length": String(body.length),
        // Filenames are unique and never reused, so immutable caching is safe.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (err) {
    console.error("[uploads] read failed:", err instanceof Error ? err.message : "unknown");
    return new Response("Temporarily unavailable", { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
