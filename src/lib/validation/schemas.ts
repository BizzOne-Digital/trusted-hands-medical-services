import { z } from "zod";
import { cleanText, isSafeUrl } from "./sanitize";

const text = (max: number) => z.string().max(max, `Must be ${max} characters or fewer`).transform(cleanText);
const requiredText = (label: string, max: number) =>
  z.string().trim().min(1, `${label} is required`).max(max, `Must be ${max} characters or fewer`).transform(cleanText);

export const phoneSchema = z
  .string()
  .trim()
  .min(7, "Enter a valid phone number")
  .max(30, "Enter a valid phone number")
  .regex(/^[+()\d\s.-]{7,30}$/, "Enter a valid phone number");

export const emailSchema = z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address"));

const notPast = (v: string) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(`${v}T00:00:00`) >= today;
};
const requiredDate = z
  .string({ error: "Select a preferred date" })
  .trim()
  .min(1, "Select a preferred date")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid date")
  .refine(notPast, "Choose today or a future date");
const requiredTime = z
  .string({ error: "Select a preferred time" })
  .trim()
  .min(1, "Select a preferred time")
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a valid time");

const optionalDate = z
  .string()
  .trim()
  .optional()
  .refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Enter a valid date")
  .refine((v) => {
    if (!v) return true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(`${v}T00:00:00`) >= today;
  }, "Choose today or a future date");

const optionalTime = z
  .string()
  .trim()
  .optional()
  .refine((v) => !v || /^([01]\d|2[0-3]):[0-5]\d$/.test(v), "Enter a valid time");

export const INQUIRY_SERVICE_OPTIONS = [
  "Shared Living Residential Housing",
  "Medical Courier",
  "Non-Medical Home Care — Information Only",
  "General Inquiry",
] as const;

export const inquirySchema = z.object({
  type: z.enum(["service_request", "quote", "information"]).default("service_request"),
  fullName: requiredText("Full name", 120),
  email: emailSchema,
  phone: phoneSchema,
  service: z.enum(INQUIRY_SERVICE_OPTIONS, { message: "Select a service" }),
  preferredDate: optionalDate,
  preferredTime: optionalTime,
  location: requiredText("City or service location", 160),
  message: text(2000).optional().default(""),
  privacyAck: z.literal(true, { message: "Please acknowledge the privacy notice" }),
  website: z.string().max(0).optional(), // honeypot
});
export type InquiryInput = z.input<typeof inquirySchema>;

export const bookingSchema = z.object({
  serviceSlug: z.string().trim().min(1, "Select a service").max(80),
  fullName: requiredText("Full name", 120),
  email: emailSchema,
  phone: phoneSchema,
  preferredDate: requiredDate,
  preferredTime: requiredTime,
  location: requiredText("City or service location", 160),
  message: text(2000).optional().default(""),
  privacyAck: z.literal(true, { message: "Please acknowledge the privacy notice" }),
  website: z.string().max(0).optional(),
});
export type BookingInput = z.input<typeof bookingSchema>;

export const testimonialSchema = z.object({
  name: requiredText("Name", 80),
  email: emailSchema,
  service: text(120).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  content: requiredText("Feedback", 1500).refine((v) => v.length >= 20, "Please share at least 20 characters"),
  consent: z.literal(true, { message: "Consent is required to publish your feedback" }),
  website: z.string().max(0).optional(),
});
export type TestimonialInput = z.input<typeof testimonialSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(200),
});

const urlField = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeUrl, "Enter a site path (starting with /) or an http(s) URL");

/* ---------- Admin ---------- */
export const adminServiceSchema = z.object({
  title: requiredText("Title", 120),
  slug: z.string().trim().toLowerCase().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens"),
  shortDescription: requiredText("Short description", 400),
  detailedDescription: text(4000).default(""),
  highlights: z.array(text(160)).max(12).default([]),
  image: urlField.default(""),
  imageAlt: text(200).default(""),
  order: z.coerce.number().int().min(0).max(999).default(0),
  ctaLabel: text(40).default("Request a Quote"),
  active: z.boolean().default(true),
  licensingStatus: z.enum(["not_required", "pending", "licensed"]).default("not_required"),
  bookingEnabled: z.boolean().default(true),
});

export const adminBookingUpdateSchema = z.object({
  status: z.enum(["pending", "confirmed", "completed", "cancelled"]).optional(),
  internalNotes: text(4000).optional(),
  preferredDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")).optional(),
  preferredTime: z.string().trim().regex(/^([01]\d|2[0-3]):[0-5]\d$/).or(z.literal("")).optional(),
  sendConfirmation: z.boolean().optional(),
});

export const adminInquiryUpdateSchema = z.object({
  status: z.enum(["new", "in_progress", "resolved", "archived"]).optional(),
  read: z.boolean().optional(),
  internalNotes: text(4000).optional(),
});

export const adminTestimonialSchema = z.object({
  name: requiredText("Name", 80),
  service: text(120).default(""),
  rating: z.coerce.number().int().min(1).max(5).nullable().optional(),
  content: requiredText("Content", 1500),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  published: z.boolean().default(false),
});

export const adminPageSchema = z.object({
  seoTitle: text(120),
  seoDescription: text(300),
  content: z.record(z.string(), z.union([text(5000), z.array(text(500)).max(30)])),
});

export const adminSettingsSchema = z.object({
  businessName: requiredText("Business name", 120),
  tagline: text(200).default(""),
  logo: urlField.default(""),
  logoDark: urlField.default(""),
  favicon: urlField.default(""),
  phone: z.string().trim().max(30).regex(/^[+()\d\s.-]*$/, "Enter a valid phone number").default(""),
  email: z.string().trim().max(254).pipe(z.email().or(z.literal(""))).default(""),
  businessHours: text(400).default(""),
  socialLinks: z
    .array(z.object({ label: requiredText("Label", 40), url: urlField.refine((v) => /^https:\/\//.test(v), "Use an https:// URL") }))
    .max(8)
    .default([]),
  seoTitle: text(120).default(""),
  seoDescription: text(300).default(""),
  ogImage: urlField.default(""),
  footerText: text(500).default(""),
  bookingEnabled: z.boolean().default(true),
  bookingNotice: text(300).default(""),
});

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
