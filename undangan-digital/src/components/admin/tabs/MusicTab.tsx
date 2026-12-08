"use client";

import { motion, useAnimationFrame } from "framer-motion";
import { AlertTriangle, Clock4, Disc3, FileAudio, ListMusic, Pause, Play, RotateCcw, Stamp, Upload, Wand2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { AmbientSynth } from "@/components/music/synth";
import { SPRING } from "@/components/ui/motion";
import { activeLyricIndex, formatLrcTime, parseLrc, stampLine } from "@/lib/lrc";
import type { PublicSetting } from "@/lib/types";
import { uploadFile } from "../api";
import { Button, Field, Panel, SaveBar, TextArea, TextInput, Toggle } from "../fields";
import { useToast } from "../Toast";
import { useSettingDraft } from "../useSettingDraft";

const MUSIC_KEYS = ["musicUrl", "musicTitle", "musicArtist", "musicAutoplay", "lyrics"] as const;

export function MusicTab({ setting, setSetting }: { setting: PublicSetting; setSetting: (s: PublicSetting) => void }) {
  const f = useSettingDraft(setting, MUSIC_KEYS, setSetting);
  const notify = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const synthRef = useRef<AmbientSynth | null>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const [uploading, setUploading] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [audioError, setAudioError] = useState(false);

  const useFile = f.draft.musicUrl !== "" && !audioError;
  const lines = useMemo(() => parseLrc(f.draft.lyrics), [f.draft.lyrics]);
  const active = activeLyricIndex(lines, time);

  const untimed = useMemo(
    () =>
      f.draft.lyrics
        .split(/\r?\n/)
        .filter((l) => l.trim() && !/^\s*\[(\d{1,3}:\d{1,2}|[a-z]+:)/i.test(l)).length,
    [f.draft.lyrics],
  );

  const getTime = () => (useFile ? audioRef.current?.currentTime ?? 0 : synthRef.current?.time ?? 0);

  useAnimationFrame(() => {
    if (!playing) return;
    const t = getTime();
    if (Math.abs(t - time) > 0.04) setTime(t);
  });

  // Gulir pratinjau lirik ke baris aktif.
  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [active]);

  useEffect(() => setAudioError(false), [f.draft.musicUrl]);

  useEffect(
    () => () => {
      synthRef.current?.dispose().catch(() => undefined);
    },
    [],
  );

  const stopAll = () => {
    audioRef.current?.pause();
    synthRef.current?.pause().catch(() => undefined);
    setPlaying(false);
  };

  const togglePlay = async () => {
    if (playing) {
      stopAll();
      return;
    }
    if (useFile && audioRef.current) {
      try {
        await audioRef.current.play();
        setPlaying(true);
      } catch {
        setAudioError(true);
        notify("Audio tidak dapat diputar — undangan akan memakai synth bawaan", "error");
      }
    } else {
      if (!synthRef.current) synthRef.current = new AmbientSynth();
      await synthRef.current.start();
      setPlaying(true);
    }
  };

  const restart = async () => {
    if (useFile && audioRef.current) {
      audioRef.current.currentTime = 0;
      setTime(0);
    } else {
      await synthRef.current?.dispose();
      synthRef.current = new AmbientSynth();
      setTime(0);
      if (playing) await synthRef.current.start();
    }
  };

  const seek = (t: number) => {
    if (useFile && audioRef.current) {
      audioRef.current.currentTime = t;
      setTime(t);
    }
  };

  /** Beri timestamp pada baris di posisi kursor, lalu pindahkan kursor ke baris berikutnya. */
  const insertTimestamp = () => {
    const ta = textRef.current;
    const text = f.draft.lyrics;
    const pos = ta ? ta.selectionStart : text.length;
    const lineStart = text.lastIndexOf("\n", pos - 1) + 1;
    let lineEnd = text.indexOf("\n", pos);
    if (lineEnd === -1) lineEnd = text.length;
    const stamped = stampLine(text.slice(lineStart, lineEnd), getTime());
    let next = text.slice(0, lineStart) + stamped + text.slice(lineEnd);
    let cursor = lineStart + stamped.length;
    if (cursor >= next.length) {
      next += "\n";
      cursor = next.length;
    } else {
      cursor += 1;
    }
    f.set("lyrics", next);
    requestAnimationFrame(() => {
      if (!ta) return;
      ta.focus();
      ta.setSelectionRange(cursor, cursor);
      // Pastikan baris berikutnya terlihat di textarea (tinggi baris 24px).
      const lineIndex = next.slice(0, cursor).split("\n").length - 1;
      ta.scrollTop = Math.max(0, lineIndex * 24 - ta.clientHeight / 2);
    });
  };

  const onUpload = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    try {
      stopAll();
      const url = await uploadFile(file, "audio");
      f.set("musicUrl", url);
      if (!f.draft.musicTitle) f.set("musicTitle", file.name.replace(/\.[^.]+$/, "").slice(0, 120));
      notify("MP3 ter-upload. Klik Simpan untuk menerapkan.");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Upload gagal", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <Panel title="Lagu Latar" description="Upload MP3 (maks. 25 MB) atau tempel URL audio. Tanpa MP3, undangan memakai synth piano & chime bawaan." icon={<Disc3 className="h-5 w-5" />}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-3 sm:col-span-2">
            <div className="flex flex-wrap items-center gap-2">
              <input ref={fileRef} type="file" accept="audio/mpeg,audio/mp3,audio/mp4,audio/x-m4a,audio/ogg,audio/wav" className="hidden" onChange={(e) => onUpload(e.target.files?.[0])} />
              <Button onClick={() => fileRef.current?.click()} loading={uploading}>
                <Upload className="h-4 w-4" /> Upload MP3
              </Button>
              {f.draft.musicUrl && (
                <Button variant="ghost" onClick={() => { stopAll(); f.set("musicUrl", ""); }}>
                  <Wand2 className="h-4 w-4" /> Pakai synth bawaan
                </Button>
              )}
            </div>
            <Field label="URL Audio" hint="Path hasil upload (/uploads/audio/...) atau URL MP3 eksternal (https://...)">
              <TextInput value={f.draft.musicUrl} onChange={(e) => f.set("musicUrl", e.target.value.trim())} placeholder="Kosong = synth ambient bawaan" />
            </Field>
            {audioError && (
              <p className="flex items-center gap-2 rounded-2xl bg-amber-500/15 px-3 py-2 text-sm text-amber-700">
                <AlertTriangle className="h-4 w-4 shrink-0" /> Audio tidak dapat dimuat. Tamu tetap mendengar synth bawaan sebagai cadangan.
              </p>
            )}
          </div>
          <Field label="Judul Lagu">
            <TextInput value={f.draft.musicTitle} onChange={(e) => f.set("musicTitle", e.target.value)} maxLength={120} />
          </Field>
          <Field label="Artis">
            <TextInput value={f.draft.musicArtist} onChange={(e) => f.set("musicArtist", e.target.value)} maxLength={120} />
          </Field>
          <div className="sm:col-span-2">
            <Toggle checked={f.draft.musicAutoplay} onChange={(v) => f.set("musicAutoplay", v)} label="Putar otomatis saat tamu menekan “Buka Undangan”" />
          </div>
        </div>
        <SaveBar dirty={f.dirty} saving={f.saving} onSave={() => f.save()} onReset={f.reset} />
      </Panel>

      <Panel
        title="Editor Lirik LRC"
        description="Format: [mm:ss.xx] Teks lirik. Putar lagu, letakkan kursor di baris, lalu tekan tombol stempel tepat saat baris dinyanyikan."
        icon={<ListMusic className="h-5 w-5" />}
      >
        {/* Pemutar pratinjau */}
        <div className="glass-strong mb-5 flex flex-wrap items-center gap-3 rounded-[1.8rem] p-3">
          <motion.button
            type="button"
            onClick={togglePlay}
            whileTap={{ scale: 0.9 }}
            transition={SPRING}
            className="btn-tactile h-12 w-12 rounded-2xl"
            aria-label={playing ? "Jeda" : "Putar"}
          >
            {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-px" />}
          </motion.button>
          <button type="button" onClick={restart} className="btn-soft h-12 w-12 rounded-2xl" aria-label="Ulang dari awal" title="Ulang dari awal">
            <RotateCcw className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2 font-mono text-lg font-semibold text-ink">
            <Clock4 className="h-4 w-4 text-accent" /> {formatLrcTime(time)}
          </div>
          <span className="rounded-full bg-accent/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-accent">
            {useFile ? "MP3" : "Synth bawaan"}
          </span>
          <motion.button
            type="button"
            onClick={insertTimestamp}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            transition={SPRING}
            className="btn-tactile ml-auto rounded-2xl px-4 py-3 text-sm"
            title="Pintasan: Ctrl/⌘ + Enter di dalam editor"
          >
            <Stamp className="h-4 w-4" /> Sisipkan Timestamp Saat Ini
          </motion.button>
          {f.draft.musicUrl && (
            <audio
              ref={audioRef}
              src={f.draft.musicUrl}
              controls
              preload="metadata"
              className="h-10 w-full"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onSeeked={() => setTime(audioRef.current?.currentTime ?? 0)}
              onError={() => {
                setAudioError(true);
                setPlaying(false);
              }}
            />
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <TextArea
              ref={textRef}
              rows={16}
              spellCheck={false}
              value={f.draft.lyrics}
              onChange={(e) => f.set("lyrics", e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  insertTimestamp();
                }
              }}
              placeholder={"[00:12.50] Baris lirik pertama\n[00:18.20] Baris lirik kedua\n\nAtau tempel lirik polos, lalu stempel per baris sambil lagu diputar."}
              className="font-mono text-sm !leading-6"
            />
            <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
              <span>{lines.length} baris bertimestamp</span>
              {untimed > 0 && (
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <AlertTriangle className="h-3.5 w-3.5" /> {untimed} baris belum ada timestamp
                </span>
              )}
            </div>
          </div>

          <div className="rounded-[1.8rem] border border-ink/10 bg-surface/30 p-4">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted">
              <FileAudio className="h-4 w-4" /> Pratinjau sinkron {useFile && "· klik baris untuk loncat"}
            </p>
            {lines.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted">Belum ada lirik bertimestamp.</p>
            ) : (
              <ol ref={listRef} className="no-scrollbar max-h-[22rem] space-y-1 overflow-y-auto">
                {lines.map((l, i) => (
                  <motion.li
                    key={`${l.time}-${i}`}
                    animate={{ scale: i === active ? 1.03 : 1, opacity: i === active ? 1 : i < active ? 0.45 : 0.7 }}
                    transition={SPRING}
                    onClick={() => seek(l.time)}
                    className={`flex cursor-pointer gap-3 rounded-2xl px-3 py-2 text-sm ${i === active ? "btn-tactile !justify-start" : "text-ink"}`}
                  >
                    <span className="font-mono text-xs opacity-70">{formatLrcTime(l.time)}</span>
                    <span className="font-semibold">{l.text || "♪"}</span>
                  </motion.li>
                ))}
              </ol>
            )}
          </div>
        </div>
        <SaveBar dirty={f.dirty} saving={f.saving} onSave={() => f.save("Lirik & musik tersimpan")} onReset={f.reset} />
      </Panel>
    </div>
  );
}
