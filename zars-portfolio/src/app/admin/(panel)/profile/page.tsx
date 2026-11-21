import { PageHeader } from "@/components/admin/PageHeader";
import { ProfileForm } from "@/components/admin/ProfileForm";
import { getProfile } from "@/lib/data";

export const metadata = { title: "Profil & Situs" };

export default async function ProfilePage() {
  const profile = await getProfile();
  return (
    <>
      <PageHeader title="Profil & Pengaturan Situs" description="Identitas, teks hero, foto, tautan sosial, dan warna aksen 3D." />
      <ProfileForm profile={profile} />
    </>
  );
}
