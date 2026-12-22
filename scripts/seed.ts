/**
 * Idempotent seed: creates missing site settings, pages, and services.
 * Never overwrites content an administrator has already edited.
 *   npm run seed
 */
import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../src/lib/db/connect";
import { DEFAULT_PAGES, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "../src/lib/content/defaults";
import { Page } from "../src/models/Page";
import { Service } from "../src/models/Service";
import { SiteSettings } from "../src/models/SiteSettings";
import { AdminSession } from "../src/models/AdminSession";
import { AdminUser } from "../src/models/AdminUser";
import { Booking } from "../src/models/Booking";
import { Inquiry } from "../src/models/Inquiry";
import { Testimonial } from "../src/models/Testimonial";
import { StoredUpload } from "../src/models/StoredUpload";
import { UploadChunk } from "../src/models/UploadChunk";
import { RateLimit } from "../src/models/RateLimit";

async function main() {
  await connectDB();
  for (const m of [AdminUser, AdminSession, Page, Service, Booking, Inquiry, Testimonial, SiteSettings, StoredUpload, UploadChunk, RateLimit]) await m.syncIndexes();
  console.log("Indexes synced.");

  const s = await SiteSettings.updateOne({ key: "global" }, { $setOnInsert: { key: "global", ...DEFAULT_SETTINGS } }, { upsert: true });
  console.log(s.upsertedCount ? "Created site settings." : "Site settings exist; left unchanged.");

  for (const page of Object.values(DEFAULT_PAGES)) {
    const r = await Page.updateOne({ slug: page.slug }, { $setOnInsert: page }, { upsert: true });
    console.log(r.upsertedCount ? `Created page: ${page.slug}` : `Page exists: ${page.slug} (unchanged)`);
  }
  for (const svc of DEFAULT_SERVICES) {
    const r = await Service.updateOne({ slug: svc.slug }, { $setOnInsert: svc }, { upsert: true });
    console.log(r.upsertedCount ? `Created service: ${svc.title}` : `Service exists: ${svc.title} (unchanged)`);
  }
  console.log("Seed complete. No testimonials or sample submissions were created.");
}

main()
  .catch((e) => { console.error("Seed failed:", e instanceof Error ? e.message : e); process.exitCode = 1; })
  .finally(() => mongoose.disconnect());
