import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_PERKS, perksFor } from "../src/invitations/pricing";

test("perksFor: Hemat terkunci, add-on galeri membuka galeri + video saja", () => {
  assert.deepEqual(perksFor("HEMAT"), { story: false, gallery: false, video: false, live: false, gift: false });
  assert.deepEqual(perksFor("HEMAT", ["Tambah Galeri Foto (>15 foto) / Video"]), { story: false, gallery: true, video: true, live: false, gift: false });
  assert.deepEqual(perksFor("STANDAR"), ALL_PERKS);
  assert.deepEqual(perksFor("CUSTOM"), ALL_PERKS);
  assert.deepEqual(perksFor(null), ALL_PERKS); // diaktifkan admin tanpa pembayaran
});
