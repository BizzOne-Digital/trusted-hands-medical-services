import { randomBytes } from "node:crypto";
import { UPLOAD_FOLDERS, type UploadFolder } from "@/models/StoredUpload";

export { MAX_UPLOAD_BYTES, CHUNK_BYTES } from "./upload-constants";

export const ALLOWED_IMAGE_TYPES = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
} as const;
export type AllowedMime = keyof typeof ALLOWED_IMAGE_TYPES;

export const FILENAME_RE = /^[a-z0-9][a-z0-9-]{0,80}\.(jpg|png|webp|gif|avif)$/;

export function isUploadFolder(v: unknown): v is UploadFolder {
  return typeof v === "string" && (UPLOAD_FOLDERS as readonly string[]).includes(v);
}

/** Identifies an image from its magic bytes. Returns null for anything else (including SVG, HTML, executables). */
export function detectImageType(buf: Uint8Array): AllowedMime | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47 && buf[4] === 0x0d && buf[5] === 0x0a && buf[6] === 0x1a && buf[7] === 0x0a)
    return "image/png";
  const ascii = (s: number, e: number) => String.fromCharCode(...buf.slice(s, e));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return "image/gif";
  if (ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) return "image/avif";
  return null;
}

export function slugifyBase(name: string) {
  const base = name.replace(/\.[^.]*$/, "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return (base || "image").slice(0, 40);
}

/** Unique, never-reused filename so served files can be cached immutably. */
export function uniqueFilename(originalName: string, mime: AllowedMime) {
  return `${slugifyBase(originalName)}-${Date.now().toString(36)}-${randomBytes(5).toString("hex")}.${ALLOWED_IMAGE_TYPES[mime]}`;
}

export function uploadUrl(folder: string, filename: string) {
  return `/api/uploads/${folder}/${filename}`;
}

export function parseUploadUrl(url: string): { folder: UploadFolder; filename: string } | null {
  const m = /^\/api\/uploads\/([a-z]+)\/([^/?#]+)$/.exec(url);
  if (!m || !isUploadFolder(m[1]) || !FILENAME_RE.test(m[2])) return null;
  return { folder: m[1], filename: m[2] };
}

/** Reads width/height from common headers without a native image library. */
export function imageDimensions(buf: Uint8Array, mime: AllowedMime): { width?: number; height?: number } {
  try {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    if (mime === "image/png") return { width: dv.getUint32(16), height: dv.getUint32(20) };
    if (mime === "image/gif") return { width: dv.getUint16(6, true), height: dv.getUint16(8, true) };
    if (mime === "image/webp") {
      const chunk = String.fromCharCode(...buf.slice(12, 16));
      if (chunk === "VP8X") return { width: 1 + (dv.getUint32(24, true) & 0xffffff), height: 1 + (dv.getUint32(27, true) & 0xffffff) };
      if (chunk === "VP8 ") return { width: dv.getUint16(26, true) & 0x3fff, height: dv.getUint16(28, true) & 0x3fff };
      if (chunk === "VP8L") {
        const b = dv.getUint32(21, true);
        return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
      }
    }
    if (mime === "image/jpeg") {
      let i = 2;
      while (i < buf.length - 9) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        const len = dv.getUint16(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
          return { height: dv.getUint16(i + 5), width: dv.getUint16(i + 7) };
        i += 2 + len;
      }
    }
  } catch {
    /* dimensions are optional metadata */
  }
  return {};
}
