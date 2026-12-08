"use client";

import { useCallback, useState } from "react";
import type { PublicSetting } from "@/lib/types";
import { apiFetch } from "./api";
import { useToast } from "./Toast";

/** Draf sebagian pengaturan + simpan ke /api/admin/settings. */
export function useSettingDraft<K extends keyof PublicSetting>(
  setting: PublicSetting,
  keys: readonly K[],
  onSaved: (s: PublicSetting) => void,
) {
  const notify = useToast();
  const pick = useCallback(
    (src: PublicSetting) => Object.fromEntries(keys.map((k) => [k, src[k]])) as Pick<PublicSetting, K>,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [keys.join("|")],
  );
  const [draft, setDraft] = useState(() => pick(setting));
  const [saving, setSaving] = useState(false);
  const dirty = keys.some((k) => draft[k] !== setting[k]);

  const set = useCallback(<F extends K>(key: F, value: PublicSetting[F]) => {
    setDraft((d) => ({ ...d, [key]: value }));
  }, []);

  const save = useCallback(
    async (message = "Perubahan tersimpan") => {
      setSaving(true);
      try {
        const res = await apiFetch<{ setting: PublicSetting }>("/api/admin/settings", { method: "PUT", json: draft });
        onSaved(res.setting);
        setDraft(pick(res.setting));
        notify(message);
        return true;
      } catch (err) {
        notify(err instanceof Error ? err.message : "Gagal menyimpan", "error");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [draft, notify, onSaved, pick],
  );

  const reset = useCallback(() => setDraft(pick(setting)), [pick, setting]);

  return { draft, set, dirty, saving, save, reset };
}
