import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CatalogHero, FacilitiesSection, FaqSection, FinalCta, OrderFlowSection, ReasonsStrip } from "@/components/school-web/CatalogSections";
import { SchoolCatalog } from "@/components/school-web/SchoolCatalog";
import { getProfile, getSchoolTemplates } from "@/lib/data";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Jasa Pembuatan Website Sekolah",
  description:
    "Website resmi sekolah & yayasan siap pakai: 3 template dengan live demo, domain .sch.id dibantu, selesai 3–7 hari kerja. Pilih beli putus atau langganan tahunan.",
  alternates: { canonical: "/layanan/website-sekolah" },
};

export default async function SchoolWebsiteServicePage() {
  const [templates, profile] = await Promise.all([getSchoolTemplates(), getProfile()]);
  const consultLink = profile.whatsapp ? whatsappLink(profile.whatsapp, "Halo Admin zars.my.id, saya ingin konsultasi jasa pembuatan website sekolah.") : null;

  return (
    <SiteShell current="website-sekolah" profile={profile}>
      <CatalogHero consultLink={consultLink} />
      <ReasonsStrip />
      <SchoolCatalog templates={templates} whatsapp={profile.whatsapp} />
      <FacilitiesSection />
      <OrderFlowSection />
      <FaqSection />
      <FinalCta consultLink={consultLink} />
    </SiteShell>
  );
}
