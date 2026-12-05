import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin zars.my.id" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const [unread, pendingReviews] = await Promise.all([prisma.message.count({ where: { isRead: false } }).catch(() => 0), prisma.review.count({ where: { status: "PENDING" } }).catch(() => 0)]);

  return (
    <div className="min-h-screen bg-crisp text-slate-900 [color-scheme:light]">
      <AdminSidebar unread={unread} pendingReviews={pendingReviews} email={session.email} />
      <main className="lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">{children}</div>
      </main>
    </div>
  );
}
