import { test } from "node:test";
import assert from "node:assert/strict";
import { calendarUrl, eventDate, fmtLong, fmtShort, fmtTime, pairName } from "../src/invitations/format";
import { defaultContent } from "../src/invitations/content";

const ev = (tanggal: string, mulai: string, zona: "WIB" | "WITA" | "WIT") => ({ ...defaultContent().acara[0], tanggal, mulai, zona });

test("eventDate memakai zona acara; tanggal kosong → null", () => {
  assert.equal(eventDate(ev("2026-12-27", "08:00", "WIB"))?.toISOString(), "2026-12-27T01:00:00.000Z");
  assert.equal(eventDate(ev("2026-12-27", "08:00", "WIT"))?.toISOString(), "2026-12-26T23:00:00.000Z");
  assert.equal(eventDate(ev("", "08:00", "WIB")), null);
});

test("format tanggal & jam di zona acara", () => {
  const d = eventDate(ev("2026-12-27", "08:00", "WITA"))!;
  assert.equal(fmtShort(d, "WITA"), "27.12.26");
  assert.equal(fmtTime(d, "WITA"), "08.00");
  assert.equal(fmtLong(d, "WITA", { weekday: "long" }), "Minggu");
});

test("pairName & tautan kalender", () => {
  const c = defaultContent();
  assert.equal(pairName(c), "… & …");
  c.pria.panggilan = "Budi";
  c.wanita.panggilan = "Ani";
  c.acara[0] = { ...c.acara[0], tanggal: "2026-12-27", mulai: "08:00", tempat: "Gedung A" };
  assert.equal(pairName(c), "Budi & Ani");
  const u = new URL(calendarUrl(c, eventDate(c.acara[0])!));
  // sama dengan undangan PHP: tanpa jam selesai = 4 jam; lokasi = tempat + alamat
  assert.equal(u.searchParams.get("dates"), "20261227T010000Z/20261227T050000Z");
  assert.equal(u.searchParams.get("location"), "Gedung A");
  c.acara[0] = { ...c.acara[0], selesai: "10:30", alamat: "Jl. Mawar 1" };
  const u2 = new URL(calendarUrl(c, eventDate(c.acara[0])!));
  assert.equal(u2.searchParams.get("dates"), "20261227T010000Z/20261227T033000Z");
  assert.equal(u2.searchParams.get("location"), "Gedung A, Jl. Mawar 1");
});
