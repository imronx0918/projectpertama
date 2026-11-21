import { CheckCheck, Inbox, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteMessage, markAllMessagesRead, setMessageRead } from "@/app/admin/_actions/messages";
import { ActionButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID } from "@/lib/utils";

export const metadata = { title: "Pesan" };

export default async function AdminMessagesPage({ searchParams }: { searchParams: Promise<{ filter?: string }> }) {
  const { filter } = await searchParams;
  const onlyUnread = filter === "unread";
  const [messages, unread, total] = await Promise.all([
    prisma.message.findMany({ where: onlyUnread ? { isRead: false } : {}, orderBy: { createdAt: "desc" } }),
    prisma.message.count({ where: { isRead: false } }),
    prisma.message.count(),
  ]);

  const tab = (active: boolean) =>
    cn("rounded-md px-3 py-1.5 text-sm transition", active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100");

  return (
    <>
      <PageHeader
        title="Pesan Masuk"
        description="Pesan dari form Contact di halaman publik."
        actions={
          unread > 0 && (
            <ActionButton action={markAllMessagesRead} className="admin-btn-secondary">
              <CheckCheck size={16} /> Tandai semua dibaca
            </ActionButton>
          )
        }
      />

      <div className="mb-4 inline-flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
        <Link href="/admin/messages" className={tab(!onlyUnread)}>
          Semua ({total})
        </Link>
        <Link href="/admin/messages?filter=unread" className={tab(onlyUnread)}>
          Belum dibaca ({unread})
        </Link>
      </div>

      {messages.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-2 p-12 text-center">
          <Inbox size={32} className="text-slate-300" />
          <p className="font-medium">{onlyUnread ? "Semua pesan sudah dibaca." : "Belum ada pesan."}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m.id} className={cn("admin-card p-5", !m.isRead && "border-l-4 border-l-emerald-500")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="font-semibold">{m.name}</p>
                    <a href={`mailto:${m.email}`} className="text-sm text-sky-700 hover:underline">
                      {m.email}
                    </a>
                    {!m.isRead && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">Baru</span>}
                  </div>
                  <p className="mt-1 text-sm font-medium text-slate-700">{m.subject ?? "(tanpa subjek)"}</p>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{m.body}</p>
                  <time className="mt-3 block text-xs text-slate-400">{formatDateID(m.createdAt, true)} WIB</time>
                </div>
                <div className="flex shrink-0 gap-1">
                  <a
                    href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? "Pesan dari zars.my.id"}`)}`}
                    title="Balas via email"
                    className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    <Reply size={15} />
                  </a>
                  <ActionButton
                    action={setMessageRead.bind(null, m.id, !m.isRead)}
                    title={m.isRead ? "Tandai belum dibaca" : "Tandai sudah dibaca"}
                    className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100"
                  >
                    {m.isRead ? <Mail size={15} /> : <MailOpen size={15} />}
                  </ActionButton>
                  <ActionButton action={deleteMessage.bind(null, m.id)} confirm="Hapus pesan ini secara permanen?" title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                    <Trash2 size={15} />
                  </ActionButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
