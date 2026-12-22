import { describe, expect, it } from "vitest";
import { adminSettingsSchema, bookingSchema, inquirySchema, testimonialSchema } from "../src/lib/validation/schemas";
import { cleanText, escapeHtml, isSafeUrl } from "../src/lib/validation/sanitize";

const future = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
const base = { fullName: "Jane Doe", email: "JANE@example.com ", phone: "(267) 555-0100", location: "Philadelphia", privacyAck: true };

describe("inquiry schema", () => {
  it("accepts a valid request and normalises email", () => {
    const r = inquirySchema.safeParse({ ...base, service: "Medical Courier", message: "Hello" });
    expect(r.success).toBe(true);
    expect(r.success && r.data.email).toBe("jane@example.com");
  });
  it("requires privacy acknowledgement and a known service", () => {
    expect(inquirySchema.safeParse({ ...base, privacyAck: false, service: "Medical Courier" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...base, service: "Surgery" }).success).toBe(false);
  });
  it("strips HTML from free text", () => {
    const r = inquirySchema.safeParse({ ...base, service: "General Inquiry", message: "<script>x</script>Hi <b>there</b>" });
    expect(r.success && r.data.message).toBe("xHi there");
  });
});

describe("booking schema", () => {
  it("requires date and time", () => {
    expect(bookingSchema.safeParse({ ...base, serviceSlug: "medical-courier" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...base, serviceSlug: "medical-courier", preferredDate: future, preferredTime: "10:30" }).success).toBe(true);
  });
  it("rejects past dates and invalid times", () => {
    expect(bookingSchema.safeParse({ ...base, serviceSlug: "x", preferredDate: "2020-01-01", preferredTime: "10:00" }).success).toBe(false);
    expect(bookingSchema.safeParse({ ...base, serviceSlug: "x", preferredDate: future, preferredTime: "25:00" }).success).toBe(false);
  });
});

describe("testimonial schema", () => {
  it("requires consent and meaningful content", () => {
    const t = { name: "A B", email: "a@b.co", content: "Wonderful, caring, and professional service.", consent: true };
    expect(testimonialSchema.safeParse(t).success).toBe(true);
    expect(testimonialSchema.safeParse({ ...t, consent: false }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...t, content: "ok" }).success).toBe(false);
    expect(testimonialSchema.safeParse({ ...t, rating: 7 }).success).toBe(false);
  });
});

describe("sanitizers", () => {
  it("cleans and escapes", () => {
    expect(cleanText(" a\u0000b<i>c</i> ")).toBe("abc");
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
  it("only allows safe URLs", () => {
    expect(isSafeUrl("/api/uploads/pages/a.png")).toBe(true);
    expect(isSafeUrl("https://example.com/a.png")).toBe(true);
    expect(isSafeUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeUrl("//evil.com/x")).toBe(false);
    expect(isSafeUrl("/images/../../etc")).toBe(false);
  });
  it("blocks unsafe settings URLs", () => {
    const r = adminSettingsSchema.safeParse({ businessName: "X", logo: "javascript:alert(1)" });
    expect(r.success).toBe(false);
  });
});
