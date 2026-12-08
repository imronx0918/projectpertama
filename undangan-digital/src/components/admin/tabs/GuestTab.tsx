"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  CircleCheck,
  CircleHelp,
  CircleX,
  Copy,
  Eye,
  EyeOff,
  MessageCircle,
  MessagesSquare,
  Search,
  Send,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SPRING } from "@/components/ui/motion";
import { copyText } from "@/lib/clipboard";
import { formatLongDate, formatTimeRange, normalizeWhatsapp, relativeTime } from "@/lib/format";
import { nameKey } from "@/lib/serialize";
import { CATEGORY_LABEL, GUEST_CATEGORIES, type AdminData, type GuestItem, type WishItem } from "@/lib/types";
import { apiFetch } from "../api";
import { Button, Field, IconButton, Panel, Select, TextArea, TextInput } from "../fields";
import { ResourceList } from "../ResourceList";
import { useToast } from "../Toast";

type GuestForm = { name: string; category: string; whatsapp: string; quota: number };
type Status = "HADIR" | "TIDAK_HADIR" | "BELUM";

const TEMPLATE_KEY = "undangan-wa-template";
const DEFAULT_TEMPLATE = `Assalamu'alaikum Warahmatullahi Wabarakatuh

Kepada Yth.
Bapak/Ibu/Saudara/i *{nama}*

Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:

*{mempelai}*

🗓️ {tanggal}
🕗 {jam}
📍 {tempat}

Info lengkap acara, lokasi, dan konfirmasi kehadiran dapat dilihat melalui undangan digital berikut:
{link}

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Wassalamu'alaikum Warahmatullahi Wabarakatuh

Kami yang berbahagia,
{mempelai}`;

const CATEGORY_STYLE: Record<GuestItem["category"], string> = {
  REGULER: "bg-sky-500/15 text-sky-600",
  VIP: "bg-amber-500/20 text-amber-700",
  KELUARGA: "bg-emerald-500/15 text-emerald-600",
};

const STATUS_META: Record<Status, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  HADIR: { label: "Hadir", cls: "text-emerald-600 bg-emerald-500/15", Icon: CircleCheck },
  TIDAK_HADIR: { label: "Tidak Hadir", cls: "text-rose-500 bg-rose-500/15", Icon: CircleX },
  BELUM: { label: "Belum Konfirmasi", cls: "text-muted bg-ink/10", Icon: CircleHelp },
};

function StatTile({ label, value, sub, Icon, index }: { label: string; value: number; sub?: string; Icon: typeof Users; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateX: -30 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ ...SPRING, delay: index * 0.06 }}
      style={{ transformPerspective: 700 }}
      className="glass squircle-sm p-4"
    >
      <Icon className="h-5 w-5 text-accent" />
      <p className="mt-2 font-display text-3xl font-semibold text-ink">{value}</p>
      <p className="text-xs font-bold uppercase tracking-widest text-muted">{label}</p>
      {sub && <p className="mt-0.5 text-[11px] text-muted/80">{sub}</p>}
    </motion.div>
  );
}

export function GuestTab({ data, setData }: { data: AdminData; setData: <K extends keyof AdminData>(key: K, value: AdminData[K]) => void }) {
  const notify = useToast();
  const s = data.setting;
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"ALL" | GuestItem["category"]>("ALL");
  const [template, setTemplate] = useState(DEFAULT_TEMPLATE);
  const [showTemplate, setShowTemplate] = useState(false);
  const [origin, setOrigin] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    const saved = window.localStorage.getItem(TEMPLATE_KEY);
    if (saved) setTemplate(saved);
  }, []);

  // Status kehadiran per tamu: RSVP terbaru yang terhubung (guestId) atau namanya sama.
  const statusOf = useMemo(() => {
    const map = new Map<number, WishItem>();
    const byName = new Map<string, WishItem>();
    for (const w of [...data.wishes].reverse()) {
      if (w.guestId) map.set(w.guestId, w);
      byName.set(nameKey(w.name), w);
    }
    return (g: GuestItem): { status: Status; wish?: WishItem } => {
      const wish = map.get(g.id) ?? byName.get(nameKey(g.name));
      return { status: wish ? wish.attendance : "BELUM", wish };
    };
  }, [data.wishes]);

  const stats = useMemo(() => {
    let hadir = 0;
    let tidak = 0;
    let belum = 0;
    for (const g of data.guests) {
      const st = statusOf(g).status;
      if (st === "HADIR") hadir++;
      else if (st === "TIDAK_HADIR") tidak++;
      else belum++;
    }
    const hadirWishes = data.wishes.filter((w) => w.attendance === "HADIR");
    return {
      total: data.guests.length,
      quota: data.guests.reduce((a, g) => a + g.quota, 0),
      hadir,
      tidak,
      belum,
      rsvpHadir: hadirWishes.length,
      rsvpTidak: data.wishes.length - hadirWishes.length,
      orang: hadirWishes.reduce((a, w) => a + w.guestCount, 0),
    };
  }, [data.guests, data.wishes, statusOf]);

  const personalLink = (name: string) => `${origin}/?${new URLSearchParams({ to: name }).toString()}`;

  const message = (g: GuestItem) =>
    template
      .replaceAll("{nama}", g.name)
      .replaceAll("{mempelai}", `${s.groomNickname} & ${s.brideNickname}`)
      .replaceAll("{tanggal}", formatLongDate(s.akadDate))
      .replaceAll("{jam}", formatTimeRange(s.akadStart, s.akadEnd, s.timezone))
      .replaceAll("{tempat}", s.resepsiVenue)
      .replaceAll("{link}", personalLink(g.name));

  const copyLink = async (g: GuestItem) => {
    if (await copyText(personalLink(g.name))) {
      setCopiedId(g.id);
      notify(`Link untuk ${g.name} tersalin`);
      setTimeout(() => setCopiedId((id) => (id === g.id ? null : id)), 2000);
    }
  };

  const sendWa = (g: GuestItem) => {
    const phone = g.whatsapp ? normalizeWhatsapp(g.whatsapp) : "";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message(g))}`;
    window.open(url, "_blank", "noopener");
  };

  const filtered = data.guests.filter(
    (g) =>
      (category === "ALL" || g.category === category) &&
      (!query.trim() || g.name.toLowerCase().includes(query.trim().toLowerCase()) || g.whatsapp.includes(query.trim())),
  );

  const moderate = async (w: WishItem) => {
    try {
      const { item } = await apiFetch<{ item: WishItem }>(`/api/admin/wishes/${w.id}`, { method: "PUT", json: { hidden: !w.hidden } });
      setData("wishes", data.wishes.map((x) => (x.id === item.id ? item : x)));
      notify(item.hidden ? "Ucapan disembunyikan dari undangan" : "Ucapan ditampilkan kembali");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal", "error");
    }
  };

  const removeWish = async (w: WishItem) => {
    if (!window.confirm(`Hapus ucapan dari ${w.name}?`)) return;
    try {
      await apiFetch(`/api/admin/wishes/${w.id}`, { method: "DELETE" });
      setData("wishes", data.wishes.filter((x) => x.id !== w.id));
      notify("Ucapan dihapus");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menghapus", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile index={0} Icon={Users} label="Total Tamu" value={stats.total} sub={`Kuota ${stats.quota} orang`} />
        <StatTile index={1} Icon={CircleCheck} label="Hadir" value={stats.hadir} sub={`${stats.rsvpHadir} RSVP · ${stats.orang} orang`} />
        <StatTile index={2} Icon={CircleX} label="Tidak Hadir" value={stats.tidak} sub={`${stats.rsvpTidak} RSVP total`} />
        <StatTile index={3} Icon={CircleHelp} label="Belum Konfirmasi" value={stats.belum} sub="dari daftar tamu" />
      </div>

      <Panel
        title="Daftar Tamu Undangan"
        description="Setiap tamu punya link personal (?to=Nama+Tamu) untuk disalin atau dikirim via WhatsApp."
        icon={<UserPlus className="h-5 w-5" />}
        actions={
          <Button variant="soft" onClick={() => setShowTemplate((v) => !v)}>
            <MessageCircle className="h-4 w-4" /> Template Pesan
          </Button>
        }
      >
        <AnimatePresence>
          {showTemplate && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={SPRING} className="overflow-hidden">
              <div className="mb-5 rounded-3xl border border-accent/30 bg-accent/5 p-4">
                <Field label="Template pesan WhatsApp" hint="Variabel: {nama} {mempelai} {tanggal} {jam} {tempat} {link} — tersimpan di perangkat ini.">
                  <TextArea rows={10} value={template} onChange={(e) => setTemplate(e.target.value)} className="font-mono text-xs" />
                </Field>
                <div className="mt-3 flex justify-end gap-2">
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setTemplate(DEFAULT_TEMPLATE);
                      window.localStorage.removeItem(TEMPLATE_KEY);
                    }}
                  >
                    Kembalikan bawaan
                  </Button>
                  <Button
                    onClick={() => {
                      window.localStorage.setItem(TEMPLATE_KEY, template);
                      notify("Template tersimpan di perangkat ini");
                    }}
                  >
                    Simpan Template
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari nama atau nomor…" className="!pl-11" />
          </div>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {(["ALL", ...GUEST_CATEGORIES] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`relative shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-colors ${category === c ? "text-onaccent" : "text-muted"}`}
              >
                {category === c && <motion.span layoutId="cat-pill" transition={SPRING} className="btn-tactile absolute inset-0 rounded-full" />}
                <span className="relative">{c === "ALL" ? "Semua" : CATEGORY_LABEL[c]}</span>
              </button>
            ))}
          </div>
        </div>

        <ResourceList<GuestItem, GuestForm>
          resource="guests"
          itemName="Tamu"
          addLabel="Tambah Tamu"
          prepend
          items={filtered}
          onChange={(items) => {
            // Gabungkan perubahan dari daftar terfilter ke daftar lengkap.
            const changed = new Map(items.map((g) => [g.id, g]));
            const removed = new Set(filtered.filter((g) => !changed.has(g.id)).map((g) => g.id));
            const added = items.filter((g) => !data.guests.some((x) => x.id === g.id));
            setData("guests", [...added, ...data.guests.filter((g) => !removed.has(g.id)).map((g) => changed.get(g.id) ?? g)]);
          }}
          empty={{ name: "", category: "REGULER", whatsapp: "", quota: 2 }}
          toForm={(g) => ({ name: g.name, category: g.category, whatsapp: g.whatsapp, quota: g.quota })}
          renderItem={(g) => {
            const { status } = statusOf(g);
            const meta = STATUS_META[status];
            return (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{g.name}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${CATEGORY_STYLE[g.category]}`}>{CATEGORY_LABEL[g.category]}</span>
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${meta.cls}`}>
                    <meta.Icon className="h-3 w-3" /> {meta.label}
                  </span>
                </div>
                <p className="text-xs text-muted">
                  {g.whatsapp || "Tanpa nomor WA"} · Kuota {g.quota} orang
                </p>
                <p className="truncate rounded-xl bg-ink/5 px-3 py-1.5 font-mono text-[11px] text-muted">{personalLink(g.name)}</p>
                <div className="flex flex-wrap gap-2">
                  <Button variant="soft" onClick={() => copyLink(g)} className="!px-3 !py-2 !text-xs">
                    {copiedId === g.id ? <CircleCheck className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === g.id ? "Tersalin" : "Salin Link"}
                  </Button>
                  <Button onClick={() => sendWa(g)} className="!bg-none !bg-[#25D366] !px-3 !py-2 !text-xs !text-white">
                    <Send className="h-3.5 w-3.5" /> Kirim via WhatsApp
                  </Button>
                </div>
              </div>
            );
          }}
          renderForm={(d, set) => (
            <>
              <Field label="Nama Tamu" className="sm:col-span-2">
                <TextInput value={d.name} onChange={(e) => set("name", e.target.value)} maxLength={120} placeholder="Bapak Ahmad & Keluarga" />
              </Field>
              <Field label="Kategori">
                <Select
                  value={d.category}
                  onChange={(v) => set("category", v)}
                  options={GUEST_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABEL[c] }))}
                />
              </Field>
              <Field label="Kuota Tamu">
                <TextInput type="number" min={1} max={50} value={d.quota} onChange={(e) => set("quota", Number(e.target.value))} />
              </Field>
              <Field label="Nomor WhatsApp" className="sm:col-span-2" hint="Contoh: 0812xxxx atau +62812xxxx">
                <TextInput value={d.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} inputMode="tel" maxLength={25} />
              </Field>
            </>
          )}
        />
      </Panel>

      <Panel title={`Ucapan & RSVP (${data.wishes.length})`} description="Moderasi: sembunyikan atau hapus ucapan yang tidak pantas." icon={<MessagesSquare className="h-5 w-5" />}>
        {data.wishes.length === 0 ? (
          <p className="rounded-3xl border border-dashed border-ink/20 px-4 py-8 text-center text-sm text-muted">Belum ada ucapan.</p>
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {data.wishes.map((w) => (
                <motion.li
                  key={w.id}
                  layout
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: w.hidden ? 0.55 : 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={SPRING}
                  className="flex gap-3 rounded-3xl border border-ink/10 bg-surface/40 p-4"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-ink">{w.name}</p>
                      <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${STATUS_META[w.attendance].cls}`}>
                        {STATUS_META[w.attendance].label}
                        {w.attendance === "HADIR" && ` · ${w.guestCount} org`}
                      </span>
                      {w.hidden && <span className="rounded-full bg-ink/10 px-2 py-0.5 text-[10px] font-bold uppercase text-muted">Disembunyikan</span>}
                    </div>
                    <p className="mt-1 whitespace-pre-line break-words text-sm text-ink/85">{w.message}</p>
                    <p className="mt-1 text-[11px] text-muted" suppressHydrationWarning>{relativeTime(w.createdAt)}</p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <IconButton label={w.hidden ? "Tampilkan" : "Sembunyikan"} onClick={() => moderate(w)}>
                      {w.hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                    </IconButton>
                    <IconButton label="Hapus ucapan" danger onClick={() => removeWish(w)}>
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </Panel>
    </div>
  );
}
