"use client";
import { CHUNK_BYTES, MAX_UPLOAD_BYTES } from "@/lib/upload-constants";

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
export type UploadResult = { ok: true; url: string; filename: string; size: number; folder: string } | { ok: false; error: string };

export function validateFile(file: File): string | null {
  if (!ACCEPT.split(",").includes(file.type)) return "Unsupported file type. Use JPG, PNG, WebP, GIF, or AVIF.";
  if (file.size > MAX_UPLOAD_BYTES) return "File is larger than 8 MB.";
  if (file.size === 0) return "File is empty.";
  return null;
}

/** Sends files ≤ 3 MB in one request and larger files in 3 MB chunks (Vercel-safe). */
export async function uploadImage(file: File, folder: string, csrf: string, onProgress?: (pct: number) => void): Promise<UploadResult> {
  const problem = validateFile(file);
  if (problem) return { ok: false, error: problem };
  const total = Math.max(1, Math.ceil(file.size / CHUNK_BYTES));
  const uploadId = total > 1 ? crypto.randomUUID().replace(/-/g, "") : null;
  for (let i = 0; i < total; i++) {
    const fd = new FormData();
    fd.append("folder", folder);
    if (uploadId) {
      fd.append("file", file.slice(i * CHUNK_BYTES, (i + 1) * CHUNK_BYTES, file.type), file.name);
      fd.append("uploadId", uploadId);
      fd.append("chunkIndex", String(i));
      fd.append("totalChunks", String(total));
      fd.append("totalSize", String(file.size));
      fd.append("originalName", file.name);
    } else {
      fd.append("file", file, file.name);
    }
    let json: Record<string, unknown> = {};
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd, headers: { "x-csrf-token": csrf } });
      json = await res.json().catch(() => ({}));
      if (!res.ok || json.success === false) return { ok: false, error: String(json.error ?? `Upload failed (${res.status})`) };
    } catch {
      return { ok: false, error: "Network error during upload." };
    }
    onProgress?.(Math.round(((i + 1) / total) * 100));
    if (i === total - 1) return { ok: true, url: String(json.url), filename: String(json.filename), size: Number(json.size), folder: String(json.folder) };
  }
  return { ok: false, error: "Upload failed." };
}
