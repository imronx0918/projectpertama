import { notFound } from "next/navigation";
import { PageHeader } from "@/components/admin/PageHeader";
import { SchoolTemplateForm } from "@/components/admin/SchoolTemplateForm";
import { parseJsonList } from "@/lib/json-list";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Edit Template Sekolah" };

export default async function EditSchoolTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await prisma.schoolTemplate.findUnique({ where: { id } });
  if (!t) notFound();
  return (
    <>
      <PageHeader title="Edit Template Sekolah" description={t.name} />
      <SchoolTemplateForm template={{ ...t, features: parseJsonList(t.features), highlights: parseJsonList(t.highlights) }} />
    </>
  );
}
