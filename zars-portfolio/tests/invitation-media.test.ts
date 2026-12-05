import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, utimesSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { detectFileType, isMp3 } from "../src/lib/file-type";
import { mediaPlan, pruneOrphans } from "../src/invitations/media";

const bytes = (...b: number[]) => new Uint8Array([...b, ...Array(16).fill(0)]);

test("isMp3: ID3 & frame sync; teks biasa & JPG bukan mp3; detectFileType tak berubah", () => {
  assert.equal(isMp3(bytes(0x49, 0x44, 0x33, 3)), true);
  assert.equal(isMp3(bytes(0xff, 0xfb, 0x90)), true);
  assert.equal(isMp3(bytes(0x49, 0x44, 0x20)), false);
  assert.equal(isMp3(bytes(0xff, 0xd8, 0xff)), false);
  assert.equal(detectFileType(bytes(0x49, 0x44, 0x33, 3)), null);
});

test("mediaPlan: draf hanya 1 foto (mengganti), tanpa musik; aktif ≤ 19 foto, musik mengganti", () => {
  assert.deepEqual(mediaPlan("DRAFT", { photos: 1, music: 0 }, "photo", 15), { replace: true });
  assert.ok("error" in mediaPlan("DRAFT", { photos: 0, music: 0 }, "music", 15));
  assert.ok("error" in mediaPlan("ACTIVE", { photos: 19, music: 0 }, "photo", 15));
  assert.deepEqual(mediaPlan("ACTIVE", { photos: 18, music: 0 }, "photo", 15), { replace: false });
  assert.deepEqual(mediaPlan("ACTIVE", { photos: 19, music: 0 }, "photo", 30), { replace: false }); // add-on galeri
  assert.ok("error" in mediaPlan("ACTIVE", { photos: 34, music: 0 }, "photo", 30));
  assert.ok("error" in mediaPlan("ACTIVE", { photos: 4, music: 0 }, "photo", 0)); // Hemat: hanya sampul & foto mempelai
  assert.deepEqual(mediaPlan("ACTIVE", { photos: 3, music: 0 }, "photo", 15), { replace: false });
  assert.deepEqual(mediaPlan("ACTIVE", { photos: 3, music: 1 }, "music", 15), { replace: true });
  assert.ok("error" in mediaPlan("EXPIRED", { photos: 0, music: 0 }, "photo", 15));
});

test("pruneOrphans: hapus berkas tak terpakai yang lebih tua dari 1 jam saja", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "zars-media-"));
  const old = new Date(Date.now() - 2 * 3600 * 1000);
  for (const f of ["pakai.jpg", "yatim-lama.jpg", "yatim-baru.jpg"]) writeFileSync(path.join(dir, f), "x");
  for (const f of ["pakai.jpg", "yatim-lama.jpg"]) utimesSync(path.join(dir, f), old, old);
  pruneOrphans(dir, JSON.stringify({ foto: { sampul: "/uploads/inv/abc12345/pakai.jpg" } }), new Date());
  assert.deepEqual(readdirSync(dir).sort(), ["pakai.jpg", "yatim-baru.jpg"]);
  rmSync(dir, { recursive: true, force: true });
});
