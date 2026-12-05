import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_PERKS, perksFor } from "../src/invitations/pricing";

test("perksFor: Hemat terkunci; add-on galeri = 30 foto (+ video untuk Hemat)", () => {
  const galeri = ["Tambah Galeri Foto (>15 foto) / Video"];
  assert.deepEqual(perksFor("HEMAT"), { story: false, gallery: 0, video: false, live: false, gift: false });
  assert.deepEqual(perksFor("HEMAT", galeri), { story: false, gallery: 30, video: true, live: false, gift: false });
  assert.deepEqual(perksFor("STANDAR"), { ...ALL_PERKS, gallery: 15 });
  assert.deepEqual(perksFor("STANDAR", galeri), { ...ALL_PERKS, gallery: 30 });
  assert.deepEqual(perksFor("CUSTOM"), { ...ALL_PERKS, gallery: 15 });
  assert.deepEqual(perksFor(null), ALL_PERKS); // diaktifkan admin tanpa pembayaran
});
