import { ProjectNav } from "@/components/layout/project-nav";

export default async function ProjectLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ projectSlug: string }>;
}) {
  const { projectSlug } = await params;

  return (
    <div className="min-h-screen">
      <ProjectNav projectSlug={projectSlug} />
      {children}
    </div>
  );
}
