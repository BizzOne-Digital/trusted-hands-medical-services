import { Suspense } from "react";
import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { Booking } from "@/models/Booking";
import { Inquiry } from "@/models/Inquiry";
import { Testimonial } from "@/models/Testimonial";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { AdminNav } from "@/components/admin/AdminNav";

async function Shell({ children }: { children: React.ReactNode }) {
  const admin = await requireAdminPage();
  await connectDB();
  const [bookings, inquiries, testimonials] = await Promise.all([
    Booking.countDocuments({ status: "pending" }),
    Inquiry.countDocuments({ read: false }),
    Testimonial.countDocuments({ status: "pending" }),
  ]);
  return (
    <AdminProvider csrf={admin.csrfToken}>
      <AdminNav email={admin.email} badges={{ "/admin/bookings": bookings, "/admin/inquiries": inquiries, "/admin/testimonials": testimonials }} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </AdminProvider>
  );
}

function ShellSkeleton() {
  return (
    <div className="lg:pl-64" aria-busy="true" aria-label="Loading">
      <div className="fixed inset-y-0 left-0 hidden w-64 bg-charcoal lg:block" />
      <div className="mx-auto max-w-7xl space-y-4 px-4 py-10 sm:px-6 lg:px-10">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-white" />
        <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />)}</div>
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    </div>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Shell>{children}</Shell>
    </Suspense>
  );
}
