import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { toProjectDTO } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Edit Proyek" };

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, categories] = await Promise.all([
    prisma.project.findUnique({ where: { id } }),
    prisma.category.findMany({ where: { kind: "PROJECT" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
  ]);
  if (!project) notFound();

  return (
    <>
      <PageHeader title="Edit Proyek" description={project.title} />
      <ProjectForm project={toProjectDTO(project)} categories={categories} />
    </>
  );
}
