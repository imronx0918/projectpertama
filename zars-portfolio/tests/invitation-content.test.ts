import assert from "node:assert/strict";
import test from "node:test";
import { defaultContent, invitationContentSchema, mergeDraft } from "../src/invitations/content";
import { activeUntil, invitationState } from "../src/invitations/state";

const ID = "cmx7abc123";
const base = () => defaultContent();

test("konten bawaan lolos skema", () => {
  assert.doesNotThrow(() => invitationContentSchema.parse(base()));
});

test("skema menolak warna & URL foto asing, galeri > 15", () => {
  assert.equal(invitationContentSchema.safeParse({ ...base(), tema: { ...base().tema, utama: "red" } }).success, false);
  for (const sampul of ["https://evil.example/x.jpg", "/uploads/inv/../x.jpg", "/uploads/projects/a.jpg"])
    assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, sampul } }).success, false, sampul);
  const ok = `/uploads/inv/${ID}/mx1-ab12.jpg`;
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, sampul: ok } }).success, true);
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, galeri: Array(16).fill(ok) } }).success, false);
  assert.equal(invitationContentSchema.safeParse({ ...base(), foto: { ...base().foto, galeri: Array(15).fill(ok) } }).success, true);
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
