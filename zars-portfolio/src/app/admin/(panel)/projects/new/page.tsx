import { PageHeader } from "@/components/admin/PageHeader";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Tambah Proyek" };

export default async function NewProjectPage() {
  const categories = await prisma.category.findMany({ where: { kind: "PROJECT" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
  return (
    <>
      <PageHeader title="Tambah Proyek" description="Isi detail proyek, upload thumbnail, lalu simpan." />
      <ProjectForm categories={categories} />
    </>
  );
}
