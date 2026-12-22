import { describe, expect, it } from "vitest";
import { FILENAME_RE, detectImageType, imageDimensions, isUploadFolder, parseUploadUrl, uniqueFilename } from "../src/lib/uploads";

const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52, 0, 0, 1, 0, 0, 0, 0, 200, 8, 2]);
const jpg = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0]);
const webp = new TextEncoder().encode("RIFF\0\0\0\0WEBPVP8 ");
const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
const exe = Uint8Array.from([0x4d, 0x5a, 0x90, 0, 3, 0, 0, 0, 4, 0, 0, 0, 0xff, 0xff]);
const html = new TextEncoder().encode("<!doctype html><html></html>");

describe("detectImageType (magic bytes)", () => {
  it("accepts real image signatures", () => {
    expect(detectImageType(png)).toBe("image/png");
    expect(detectImageType(jpg)).toBe("image/jpeg");
    expect(detectImageType(webp)).toBe("image/webp");
    expect(detectImageType(new TextEncoder().encode("GIF89a......"))).toBe("image/gif");
  });
  it("rejects SVG, HTML, executables and tiny files", () => {
    expect(detectImageType(svg)).toBeNull();
    expect(detectImageType(html)).toBeNull();
    expect(detectImageType(exe)).toBeNull();
    expect(detectImageType(Uint8Array.from([0xff, 0xd8]))).toBeNull();
  });
});

describe("folders and filenames", () => {
  it("whitelists folders", () => {
    for (const f of ["products", "gallery", "pages", "misc"]) expect(isUploadFolder(f)).toBe(true);
    for (const f of ["../etc", "uploads", "", "PAGES", null]) expect(isUploadFolder(f)).toBe(false);
  });
  it("generates unique, safe filenames", () => {
    const a = uniqueFilename("My Photo (1).JPG", "image/jpeg");
    const b = uniqueFilename("My Photo (1).JPG", "image/jpeg");
    expect(a).not.toBe(b);
    expect(FILENAME_RE.test(a)).toBe(true);
    expect(a.endsWith(".jpg")).toBe(true);
    expect(FILENAME_RE.test(uniqueFilename("../../evil.php", "image/png"))).toBe(true);
  });
  it("rejects traversal and bad names", () => {
    for (const n of ["../x.png", "..%2fx.png", "x.svg", "x.php", "a/b.png", "X.PNG", ".png", "x.png.exe"]) expect(FILENAME_RE.test(n)).toBe(false);
  });
  it("parses only valid upload URLs", () => {
    expect(parseUploadUrl("/api/uploads/pages/hero-abc.webp")).toEqual({ folder: "pages", filename: "hero-abc.webp" });
    expect(parseUploadUrl("/api/uploads/secret/x.png")).toBeNull();
    expect(parseUploadUrl("/api/uploads/pages/../x.png")).toBeNull();
    expect(parseUploadUrl("/images/hero.webp")).toBeNull();
  });
});

describe("imageDimensions", () => {
  it("reads PNG size", () => expect(imageDimensions(png, "image/png")).toEqual({ width: 256, height: 200 }));
});
