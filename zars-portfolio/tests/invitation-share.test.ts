import { test } from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_WA, shareLink, waLink, waMessage } from "../src/invitations/share";

test("shareLink: nama tamu di-encode", () => {
  assert.equal(shareLink("https://zars.my.id/", "budi-ani", "Pak Joko & Kel."), "https://zars.my.id/u/budi-ani?to=Pak%20Joko%20%26%20Kel.");
  assert.equal(shareLink("https://zars.my.id", "budi-ani", "  "), "https://zars.my.id/u/budi-ani");
});

test("waMessage mengganti keempat penanda", () => {
  const m = waMessage("{nama}|{mempelai}|{tanggal}|{link}", { nama: "Pak Joko", mempelai: "Budi & Ani", tanggal: "Minggu, 14 Maret 2027", link: "https://x" });
  assert.equal(m, "Pak Joko|Budi & Ani|Minggu, 14 Maret 2027|https://x");
  assert.ok(DEFAULT_WA.includes("{nama}") && DEFAULT_WA.includes("{link}"));
  assert.equal(waLink("halo dunia"), "https://wa.me/?text=halo%20dunia");
});
