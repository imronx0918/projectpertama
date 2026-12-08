"use client";

import { motion } from "framer-motion";
import { CalendarHeart, Eye, KeyRound, Landmark, Palette, ScrollText, Smartphone, Sparkles, UsersRound, Wallet } from "lucide-react";
import { useState } from "react";
import { THEME_KEYS, THEMES, type ThemeKey } from "@/config/themes";
import { SPRING } from "@/components/ui/motion";
import { formatLongDate, formatTimeRange, groupDigits } from "@/lib/format";
import type { AdminData, GiftItem, PublicSetting, StoryItem } from "@/lib/types";
import { apiFetch } from "../api";
import { Button, Field, ImageUpload, Panel, SaveBar, Select, TextArea, TextInput } from "../fields";
import { ResourceList } from "../ResourceList";
import { useToast } from "../Toast";
import { useSettingDraft } from "../useSettingDraft";

interface TabProps {
  data: AdminData;
  setSetting: (s: PublicSetting) => void;
  setData: <K extends keyof AdminData>(key: K, value: AdminData[K]) => void;
  previewTheme: ThemeKey;
  setPreviewTheme: (t: ThemeKey) => void;
}

const CHILD_ORDERS = ["pertama", "kedua", "ketiga", "keempat", "kelima", "bungsu", "tunggal"];

function ThemePanel({ data, setSetting, previewTheme, setPreviewTheme }: TabProps) {
  const notify = useToast();
  const [saving, setSaving] = useState(false);
  const active = data.setting.theme;

  const choose = (key: ThemeKey) => setPreviewTheme(key);
  const save = async () => {
    setSaving(true);
    try {
      const { setting } = await apiFetch<{ setting: PublicSetting }>("/api/admin/settings", {
        method: "PUT",
        json: { theme: previewTheme },
      });
      setSetting(setting);
      notify(`Tema "${THEMES[previewTheme].name}" kini aktif`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal menyimpan tema", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel
      title="Tema Aktif"
      description="Pilih nuansa 3D undangan. Panel admin ikut berubah warna sebagai pratinjau."
      icon={<Palette className="h-5 w-5" />}
    >
      <div className="grid gap-4 md:grid-cols-3">
        {THEME_KEYS.map((key) => {
          const t = THEMES[key];
          const selected = previewTheme === key;
          return (
            <motion.button
              key={key}
              type="button"
              onClick={() => choose(key)}
              whileHover={{ y: -4, rotateX: 6 }}
              whileTap={{ scale: 0.97 }}
              transition={SPRING}
              style={{ transformPerspective: 800 }}
              className={`relative overflow-hidden rounded-[1.8rem] border-2 p-4 text-left transition-colors ${
                selected ? "border-accent" : "border-transparent"
              }`}
            >
              <div
                className="mb-3 h-24 rounded-[1.3rem]"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${t.colors.accent2}, transparent 45%), linear-gradient(135deg, ${t.colors.bgFrom}, ${t.colors.bgTo})`,
                  boxShadow: "inset 1px 1px 0 rgba(255,255,255,.5), 0 10px 24px -12px rgba(0,0,0,.4)",
                }}
              >
                <div className="flex h-full items-end gap-1.5 p-3">
                  {t.swatches.map((c) => (
                    <span key={c} className="h-5 w-5 rounded-full border border-white/60 shadow" style={{ background: c }} />
                  ))}
                </div>
              </div>
              <p className="font-display text-lg font-semibold text-ink">{t.name}</p>
              <p className="text-xs text-muted">{t.tagline}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted/90">{t.description}</p>
              {active === key && (
                <span className="absolute right-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold uppercase text-onaccent">
                  Aktif
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="soft" onClick={() => window.open(`/?theme=${previewTheme}`, "_blank", "noopener")}>
          <Eye className="h-4 w-4" /> Pratinjau Tema
        </Button>
        <Button onClick={save} loading={saving} disabled={previewTheme === active}>
          <Sparkles className="h-4 w-4" /> Jadikan Tema Aktif
        </Button>
      </div>
    </Panel>
  );
}

const COUPLE_KEYS = [
  "groomNickname",
  "groomFullName",
  "groomChildOrder",
  "groomFather",
  "groomMother",
  "groomPhoto",
  "groomInstagram",
  "brideNickname",
  "brideFullName",
  "brideChildOrder",
  "brideFather",
  "brideMother",
  "bridePhoto",
  "brideInstagram",
] as const;

function CouplePanel({ data, setSetting }: TabProps) {
  const f = useSettingDraft(data.setting, COUPLE_KEYS, setSetting);
  const person = (who: "groom" | "bride") => {
    const k = <S extends string>(suffix: S) => `${who}${suffix}` as `${typeof who}${S}`;
    const role = who === "groom" ? "Mempelai Pria" : "Mempelai Wanita";
    return (
      <div className="space-y-4 rounded-3xl border border-ink/10 bg-surface/30 p-4">
        <p className="font-display text-lg font-semibold text-ink">{role}</p>
        <ImageUpload label={role} value={f.draft[k("Photo")]} onChange={(url) => f.set(k("Photo"), url)} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama Panggilan">
            <TextInput value={f.draft[k("Nickname")]} onChange={(e) => f.set(k("Nickname"), e.target.value)} maxLength={40} />
          </Field>
          <Field label="Anak ke-" hint={`Tampil: "${who === "groom" ? "Putra" : "Putri"} ${f.draft[k("ChildOrder")]} dari"`}>
            <TextInput
              list="child-orders"
              value={f.draft[k("ChildOrder")]}
              onChange={(e) => f.set(k("ChildOrder"), e.target.value)}
              maxLength={30}
            />
          </Field>
          <Field label="Nama Lengkap" className="sm:col-span-2">
            <TextInput value={f.draft[k("FullName")]} onChange={(e) => f.set(k("FullName"), e.target.value)} maxLength={120} />
          </Field>
          <Field label="Nama Ayah">
            <TextInput value={f.draft[k("Father")]} onChange={(e) => f.set(k("Father"), e.target.value)} maxLength={120} />
          </Field>
          <Field label="Nama Ibu">
            <TextInput value={f.draft[k("Mother")]} onChange={(e) => f.set(k("Mother"), e.target.value)} maxLength={120} />
          </Field>
          <Field label="Instagram (opsional)" className="sm:col-span-2">
            <TextInput
              value={f.draft[k("Instagram")]}
              onChange={(e) => f.set(k("Instagram"), e.target.value)}
              placeholder="@username"
              maxLength={60}
            />
          </Field>
        </div>
      </div>
    );
  };
  return (
    <Panel title="Data Mempelai" description="Nama, orang tua, dan foto profil berbingkai blob." icon={<UsersRound className="h-5 w-5" />}>
      <datalist id="child-orders">
        {CHILD_ORDERS.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
      <div className="grid gap-5 lg:grid-cols-2">
        {person("groom")}
        {person("bride")}
      </div>
      <SaveBar dirty={f.dirty} saving={f.saving} onSave={() => f.save()} onReset={f.reset} />
    </Panel>
  );
}

const EVENT_KEYS = [
  "timezone",
  "akadDate",
  "akadStart",
  "akadEnd",
  "akadVenue",
  "akadAddress",
  "akadMapsUrl",
  "resepsiDate",
  "resepsiStart",
  "resepsiEnd",
  "resepsiVenue",
  "resepsiAddress",
  "resepsiMapsUrl",
] as const;

function EventPanel({ data, setSetting }: TabProps) {
  const f = useSettingDraft(data.setting, EVENT_KEYS, setSetting);
  const block = (ev: "akad" | "resepsi") => {
    const k = <S extends string>(suffix: S) => `${ev}${suffix}` as `${typeof ev}${S}`;
    return (
      <div className="space-y-4 rounded-3xl border border-ink/10 bg-surface/30 p-4">
        <div>
          <p className="font-display text-lg font-semibold text-ink">{ev === "akad" ? "Akad Nikah" : "Resepsi"}</p>
          <p className="text-xs text-muted">
            {formatLongDate(f.draft[k("Date")])} · {formatTimeRange(f.draft[k("Start")], f.draft[k("End")], f.draft.timezone)}
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tanggal">
            <TextInput type="date" value={f.draft[k("Date")]} onChange={(e) => f.set(k("Date"), e.target.value)} />
          </Field>
          <Field label="Mulai">
            <TextInput type="time" value={f.draft[k("Start")]} onChange={(e) => f.set(k("Start"), e.target.value)} />
          </Field>
          <Field label="Selesai" hint="Kosongkan = 'Selesai'">
            <TextInput type="time" value={f.draft[k("End")]} onChange={(e) => f.set(k("End"), e.target.value)} />
          </Field>
          <Field label="Nama Tempat" className="sm:col-span-3">
            <TextInput value={f.draft[k("Venue")]} onChange={(e) => f.set(k("Venue"), e.target.value)} maxLength={160} />
          </Field>
          <Field label="Alamat" className="sm:col-span-3">
            <TextArea rows={2} value={f.draft[k("Address")]} onChange={(e) => f.set(k("Address"), e.target.value)} maxLength={400} />
          </Field>
          <Field label="Link Google Maps" className="sm:col-span-3">
            <TextInput
              type="url"
              value={f.draft[k("MapsUrl")]}
              onChange={(e) => f.set(k("MapsUrl"), e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
            />
          </Field>
        </div>
      </div>
    );
  };
  return (
    <Panel
      title="Akad & Resepsi"
      description="Countdown dihitung menuju waktu mulai akad."
      icon={<CalendarHeart className="h-5 w-5" />}
      actions={
        <div className="w-36">
          <Select
            value={f.draft.timezone}
            onChange={(v) => f.set("timezone", v)}
            options={[
              { value: "WIB", label: "WIB (UTC+7)" },
              { value: "WITA", label: "WITA (UTC+8)" },
              { value: "WIT", label: "WIT (UTC+9)" },
            ]}
          />
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {block("akad")}
        {block("resepsi")}
      </div>
      <SaveBar dirty={f.dirty} saving={f.saving} onSave={() => f.save()} onReset={f.reset} />
    </Panel>
  );
}

const TEXT_KEYS = ["openingGreeting", "openingText", "quoteText", "quoteSource", "closingText", "hashtag"] as const;

function TextPanel({ data, setSetting }: TabProps) {
  const f = useSettingDraft(data.setting, TEXT_KEYS, setSetting);
  return (
    <Panel title="Teks Undangan" description="Salam pembuka, kutipan, dan kalimat penutup." icon={<ScrollText className="h-5 w-5" />}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Salam Pembuka">
          <TextInput value={f.draft.openingGreeting} onChange={(e) => f.set("openingGreeting", e.target.value)} maxLength={160} />
        </Field>
        <Field label="Hashtag">
          <TextInput value={f.draft.hashtag} onChange={(e) => f.set("hashtag", e.target.value)} placeholder="#KitaMenikah" maxLength={60} />
        </Field>
        <Field label="Kalimat Pembuka" className="sm:col-span-2">
          <TextArea rows={2} value={f.draft.openingText} onChange={(e) => f.set("openingText", e.target.value)} maxLength={1000} />
        </Field>
        <Field label="Kutipan / Ayat" className="sm:col-span-2">
          <TextArea rows={3} value={f.draft.quoteText} onChange={(e) => f.set("quoteText", e.target.value)} maxLength={1000} />
        </Field>
        <Field label="Sumber Kutipan">
          <TextInput value={f.draft.quoteSource} onChange={(e) => f.set("quoteSource", e.target.value)} maxLength={120} />
        </Field>
        <Field label="Kalimat Penutup" className="sm:col-span-2">
          <TextArea rows={3} value={f.draft.closingText} onChange={(e) => f.set("closingText", e.target.value)} maxLength={1000} />
        </Field>
      </div>
      <SaveBar dirty={f.dirty} saving={f.saving} onSave={() => f.save()} onReset={f.reset} />
    </Panel>
  );
}

type StoryForm = { title: string; dateLabel: string; description: string };
type GiftForm = { type: string; provider: string; accountNumber: string; accountName: string };

function SecurityPanel() {
  const notify = useToast();
  const [currentPin, setCurrent] = useState("");
  const [newPin, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const digits = (v: string) => v.replace(/\D/g, "").slice(0, 8);
  const submit = async () => {
    if (newPin !== confirm) {
      notify("Konfirmasi PIN tidak sama", "error");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/admin/pin", { method: "PUT", json: { currentPin, newPin } });
      notify("PIN admin berhasil diganti");
      setCurrent("");
      setNew("");
      setConfirm("");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Gagal mengganti PIN", "error");
    } finally {
      setSaving(false);
    }
  };
  return (
    <Panel title="Keamanan" description="Ganti PIN login admin (4–8 digit angka)." icon={<KeyRound className="h-5 w-5" />}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="PIN Lama">
          <TextInput type="password" inputMode="numeric" value={currentPin} onChange={(e) => setCurrent(digits(e.target.value))} autoComplete="current-password" />
        </Field>
        <Field label="PIN Baru">
          <TextInput type="password" inputMode="numeric" value={newPin} onChange={(e) => setNew(digits(e.target.value))} autoComplete="new-password" />
        </Field>
        <Field label="Ulangi PIN Baru">
          <TextInput type="password" inputMode="numeric" value={confirm} onChange={(e) => setConfirm(digits(e.target.value))} autoComplete="new-password" />
        </Field>
      </div>
      <div className="mt-5 flex justify-end">
        <Button onClick={submit} loading={saving} disabled={currentPin.length < 4 || newPin.length < 4 || confirm.length < 4}>
          <KeyRound className="h-4 w-4" /> Ganti PIN
        </Button>
      </div>
    </Panel>
  );
}

export function ContentTab(props: TabProps) {
  const { data, setData } = props;
  return (
    <div className="space-y-6">
      <ThemePanel {...props} />
      <CouplePanel {...props} />
      <EventPanel {...props} />
      <TextPanel {...props} />

      <Panel title="Alur Kisah Cinta" description="Milestone perjalanan cinta di jalur berkelok." icon={<CalendarHeart className="h-5 w-5" />}>
        <ResourceList<StoryItem, StoryForm>
          resource="stories"
          itemName="Kisah"
          addLabel="Tambah Milestone"
          orderable
          items={data.stories}
          onChange={(items) => setData("stories", items)}
          empty={{ title: "", dateLabel: "", description: "" }}
          toForm={(s) => ({ title: s.title, dateLabel: s.dateLabel, description: s.description })}
          renderItem={(s) => (
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-accent">{s.dateLabel}</span>
              <p className="font-display text-lg font-semibold text-ink">{s.title}</p>
              <p className="line-clamp-2 text-sm text-muted">{s.description}</p>
            </div>
          )}
          renderForm={(d, set) => (
            <>
              <Field label="Judul">
                <TextInput value={d.title} onChange={(e) => set("title", e.target.value)} maxLength={120} placeholder="Pertemuan Pertama" />
              </Field>
              <Field label="Waktu">
                <TextInput value={d.dateLabel} onChange={(e) => set("dateLabel", e.target.value)} maxLength={60} placeholder="Agustus 2019" />
              </Field>
              <Field label="Cerita" className="sm:col-span-2">
                <TextArea rows={3} value={d.description} onChange={(e) => set("description", e.target.value)} maxLength={1200} />
              </Field>
            </>
          )}
        />
      </Panel>

      <Panel title="Amplop Digital" description="Rekening bank & e-wallet untuk tanda kasih." icon={<Wallet className="h-5 w-5" />}>
        <ResourceList<GiftItem, GiftForm>
          resource="gifts"
          itemName="Rekening"
          addLabel="Tambah Rekening"
          orderable
          items={data.gifts}
          onChange={(items) => setData("gifts", items)}
          empty={{ type: "bank", provider: "", accountNumber: "", accountName: "" }}
          toForm={(g) => ({ type: g.type, provider: g.provider, accountNumber: g.accountNumber, accountName: g.accountName })}
          renderItem={(g) => (
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-[var(--card-text)]" style={{ background: "var(--card-gradient)" }}>
                {g.type === "ewallet" ? <Smartphone className="h-5 w-5" /> : <Landmark className="h-5 w-5" />}
              </span>
              <div className="min-w-0">
                <p className="font-semibold text-ink">
                  {g.provider} · <span className="font-mono">{groupDigits(g.accountNumber)}</span>
                </p>
                <p className="truncate text-sm text-muted">a.n. {g.accountName}</p>
              </div>
            </div>
          )}
          renderForm={(d, set) => (
            <>
              <Field label="Jenis">
                <Select
                  value={d.type}
                  onChange={(v) => set("type", v)}
                  options={[
                    { value: "bank", label: "Rekening Bank" },
                    { value: "ewallet", label: "E-Wallet" },
                  ]}
                />
              </Field>
              <Field label="Bank / E-Wallet">
                <TextInput value={d.provider} onChange={(e) => set("provider", e.target.value)} maxLength={40} placeholder="BCA / DANA / GoPay" />
              </Field>
              <Field label="Nomor Rekening / HP">
                <TextInput value={d.accountNumber} onChange={(e) => set("accountNumber", e.target.value)} maxLength={40} inputMode="numeric" />
              </Field>
              <Field label="Atas Nama">
                <TextInput value={d.accountName} onChange={(e) => set("accountName", e.target.value)} maxLength={120} />
              </Field>
            </>
          )}
        />
      </Panel>

      <SecurityPanel />
    </div>
  );
}
