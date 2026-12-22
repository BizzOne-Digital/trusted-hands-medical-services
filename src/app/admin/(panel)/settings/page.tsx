import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { DEFAULT_SETTINGS, type Settings } from "@/lib/content/defaults";
import { emailConfigured } from "@/lib/email/mailer";
import { SiteSettings } from "@/models/SiteSettings";
import { PageHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

export default async function SettingsAdmin() {
  await requireAdminPage();
  await connectDB();
  const doc = await SiteSettings.findOne({ key: "global" }).select("-_id -__v -key -createdAt -updatedAt").lean();
  const initial: Settings = { ...DEFAULT_SETTINGS, ...(doc ? serialize<Partial<Settings>>(doc) : {}) };
  return (
    <>
      <PageHeader title="Website settings" description="Business details, branding, SEO defaults, footer, and booking availability." />
      <SettingsForm initial={initial} email={{ configured: emailConfigured(), recipient: process.env.BUSINESS_EMAIL || "" }} />
    </>
  );
}
