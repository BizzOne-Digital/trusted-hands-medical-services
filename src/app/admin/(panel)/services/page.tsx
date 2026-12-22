import { requireAdminPage } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/connect";
import { serialize } from "@/lib/db/serialize";
import { Service } from "@/models/Service";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { ServiceEditor, type AdminService } from "@/components/admin/ServiceEditor";

export const metadata = { title: "Services" };

export default async function ServicesAdmin() {
  await requireAdminPage();
  await connectDB();
  const items = serialize<AdminService[]>(await Service.find().sort({ order: 1, title: 1 }).lean());
  return (
    <>
      <PageHeader title="Services" description="Manage services shown on the website. Services with licensing pending can never be booked online." />
      <div className="mb-6"><ServiceEditor /></div>
      {items.length === 0 ? <EmptyState title="No services yet" text="Run the seed script or add a service above." /> : (
        <ul className="space-y-3">{items.map((s) => <li key={s._id}><ServiceEditor service={s} /></li>)}</ul>
      )}
    </>
  );
}
