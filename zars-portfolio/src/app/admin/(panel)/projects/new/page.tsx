import { PageHeader } from "@/components/admin/PageHeader";
import { ProjectForm } from "@/components/admin/ProjectForm";

export const metadata = { title: "Tambah Proyek" };

export default function NewProjectPage() {
  return (
    <>
      <PageHeader title="Tambah Proyek" description="Isi detail proyek, upload thumbnail, lalu simpan." />
      <ProjectForm />
    </>
  );
}
