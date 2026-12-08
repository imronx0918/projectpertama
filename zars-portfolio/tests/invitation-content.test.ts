import assert from "node:assert/strict";
import test from "node:test";
import { defaultContent, invitationContentSchema, mergeDraft, parseContent } from "../src/invitations/content";
import { youtubeId } from "../src/invitations/format";
import { activeUntil, invitationState } from "../src/invitations/state";

const ID = "cmx7abc123";
const base = () => defaultContent();

test("konten bawaan lolos skema", () => {
  assert.doesNotThrow(() => invitationContentSchema.parse(base()));
});

test("skema menolak warna & URL foto asing, galeri > 30", () => {
  assert.equal(invitationContentSchema.safeParse({ ...base(), tema: { ...base().tema, utama: "red" } }).success, false);
  for (const sampul of ["https://evil.example/x.jpg", "/uploads/inv/../x.jpg", "/uploads/projects/a.jpg"])
    assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, sampul } }).success, false, sampul);
  const ok = `/uploads/inv/${ID}/mx1-ab12.jpg`;
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, sampul: ok } }).success, true);
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, galeri: Array(31).fill(ok) } }).success, false);
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, galeri: Array(30).fill(ok) } }).success, true);
});

test("mergeDraft hanya menyalin isian draf", () => {
  const prev = base();
  const input = { ...prev, pria: { ...prev.pria, panggilan: "Budi", ayah: "Pak X" }, kisah: { ...prev.kisah, judul: "Diubah" }, tema: { ...prev.tema, utama: "#112233" } };
  input.acara = [{ ...prev.acara[0], tanggal: "2027-02-14", tempat: "Gedung X" }];
  const r = mergeDraft(prev, input);
  assert.equal(r.pria.panggilan, "Budi");
  assert.equal(r.pria.ayah, prev.pria.ayah);
  assert.equal(r.kisah.judul, prev.kisah.judul);
  assert.equal(r.acara[0].tanggal, "2027-02-14");
  assert.equal(r.acara[0].tempat, prev.acara[0].tempat);
  assert.equal(r.tema.utama, "#112233");
});

test("invitationState turunan dari pembayaran & masa aktif", () => {
  const inv = { disabled: false, activeUntilOverride: null };
  const paid = new Date("2026-01-01T00:00:00Z");
  assert.equal(invitationState(inv, null, new Date()), "DRAFT");
  assert.equal(invitationState(inv, paid, new Date("2026-12-31T00:00:00Z")), "ACTIVE");
  assert.equal(invitationState(inv, paid, new Date("2027-01-02T00:00:00Z")), "EXPIRED");
  const ext = { disabled: false, activeUntilOverride: new Date("2027-06-01T00:00:00Z") };
  assert.equal(invitationState(ext, paid, new Date("2027-02-01T00:00:00Z")), "ACTIVE");
  assert.equal(invitationState({ disabled: true, activeUntilOverride: null }, paid, new Date("2026-02-01T00:00:00Z")), "DISABLED");
  assert.equal(activeUntil(paid, null)?.toISOString(), "2027-01-01T00:00:00.000Z");
  assert.equal(activeUntil(null, null), null);
});

test("konten lama tanpa video/live tetap terbaca utuh; video hanya YouTube; live wajib https", () => {
  const old = base() as Record<string, unknown>;
  delete old.video;
  delete old.live;
  const parsed = parseContent(JSON.stringify({ ...old, pria: { ...base().pria, panggilan: "Budi" } }));
  assert.equal(parsed.pria.panggilan, "Budi");
  assert.deepEqual(parsed.video, { url: "" });
  assert.deepEqual(parsed.live, { aktif: false, url: "", teks: "" });
  for (const url of ["https://www.youtube.com/watch?v=dQw4w9WgXcQ", "https://youtu.be/dQw4w9WgXcQ?t=3", "https://youtube.com/shorts/dQw4w9WgXcQ", "https://www.youtube.com/live/dQw4w9WgXcQ"]) {
    assert.equal(invitationContentSchema.safeParse({ ...base(), video: { url } }).success, true, url);
    assert.equal(youtubeId(url), "dQw4w9WgXcQ");
  }
  assert.equal(invitationContentSchema.safeParse({ ...base(), video: { url: "https://evil.example/v.mp4" } }).success, false);
  assert.equal(invitationContentSchema.safeParse({ ...base(), live: { aktif: true, url: "javascript:alert(1)", teks: "" } }).success, false);
  assert.equal(youtubeId("https://vimeo.com/123"), null);
});

test("mergeDraft tidak menyalin video & live (fitur berbayar)", () => {
  const prev = base();
  const input = { ...prev, video: { url: "https://youtu.be/dQw4w9WgXcQ" }, live: { aktif: true, url: "https://zoom.us/j/1", teks: "x" } };
  const m = mergeDraft(prev, input);
  assert.deepEqual([m.video.url, m.live.aktif], ["", false]);
});

test("data demo setiap template lolos skema & warna bawaan valid", async () => {
  const { klasikDemo } = await import("../src/invitations/templates/klasik/demo");
  const { zamrudDemo } = await import("../src/invitations/templates/zamrud/demo");
  const { TEMPLATE_KEYS, TEMPLATE_THEMES } = await import("../src/invitations/template-keys");
  const { existsSync } = await import("node:fs");
  for (const demo of [klasikDemo, zamrudDemo]) {
    const c = demo();
    // Foto demo = berkas statis di public/invitations/demo (skema sengaja hanya menerima unggahan undangan sendiri).
    for (const f of [c.foto.sampul, c.foto.pria, c.foto.wanita, ...c.foto.galeri]) assert.ok(/^\/invitations\/demo\/[a-z0-9-]+\.jpg$/.test(f) && existsSync(`public${f}`), f);
    const tanpaFoto = { ...c, foto: { sampul: "", pria: "", wanita: "", galeri: [] } };
    assert.equal(invitationContentSchema.safeParse(tanpaFoto).success, true);
  }
  for (const k of TEMPLATE_KEYS) assert.equal(invitationContentSchema.shape.tema.safeParse(TEMPLATE_THEMES[k]).success, true, k);
});
