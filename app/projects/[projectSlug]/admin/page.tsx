import { AdminDashboard } from "@/components/admin/admin-dashboard";

export default async function AdminPage({
  params
}: {
  params: Promise<{ projectSlug: string }>;
}) {
  const { projectSlug } = await params;
  return <AdminDashboard projectSlug={projectSlug} />;
}
