import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY, YEARS, fmtHour, moonAge, moonLight, moonName } from "../src/components/school-demos/falak/data";

test("fase bulan cocok dengan gerhana yang tercatat", () => {
  // Gerhana matahari = bulan baru; gerhana bulan = purnama.
  for (const t of ["2016-03-09T01:57:00Z", "2023-04-20T04:17:00Z"]) {
    const age = moonAge(new Date(t));
    assert.ok(moonLight(age) < 0.02, `${t}: ${moonLight(age)}`);
    assert.equal(moonName(age), "Bulan baru");
  }
  for (const t of ["2018-07-27T20:22:00Z", "2022-11-08T10:59:00Z"]) {
    const age = moonAge(new Date(t));
    assert.ok(moonLight(age) > 0.98, `${t}: ${moonLight(age)}`);
    assert.equal(moonName(age), "Purnama");
  }
});

test("jadwal menutup 24 jam tanpa celah; target juz naik sampai 30", () => {
  DAY.forEach((d, i) => assert.equal(d.to, DAY[(i + 1) % DAY.length]!.from));
  assert.equal(DAY.reduce((s, d) => s + ((d.to - d.from + 24) % 24), 0), 24);
  assert.equal(fmtHour(3.5), "03.30");
  assert.ok(YEARS.every((y, i) => i === 0 || y.juz > YEARS[i - 1]!.juz));
  assert.equal(YEARS.at(-1)!.juz, 30);
});
