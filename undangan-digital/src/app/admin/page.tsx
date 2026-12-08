import type { Metadata } from "next";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { ThemeStyle } from "@/components/ui/ThemeStyle";
import { resolveTheme } from "@/config/themes";
import { isAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";
import { verifyPin } from "@/lib/pin";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Panel Admin — Undangan Digital",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const setting = await prisma.setting.findUnique({ where: { id: 1 }, select: { theme: true, pinHash: true } });
  if (!setting) return <SetupNotice />;
  const theme = resolveTheme(null, setting.theme);

  if (!(await isAdmin())) {
    return (
      <>
        <ThemeStyle theme={theme} />
        <AdminLogin />
      </>
    );
  }

  const data = await getAdminData();
  return (
    <>
      <ThemeStyle theme={theme} />
      <AdminDashboard initial={data} defaultPin={verifyPin("123456", setting.pinHash)} />
    </>
  );
}
