import { test } from "node:test";
import assert from "node:assert/strict";
import { baseScale, clampOffset, sourceRect } from "../src/lib/crop";

test("baseScale: sisi terpendek gambar pas memenuhi kotak", () => {
  assert.equal(baseScale(1000, 500, 250), 0.5); // tinggi 500 -> 250
  assert.equal(baseScale(400, 800, 200), 0.5); // lebar 400 -> 200
});

test("clampOffset: gambar tidak boleh digeser sampai kotak berlubang", () => {
  // lebar tampil 500 di kotak 250: geser sah antara -250 dan 0
  assert.equal(clampOffset(50, 1000, 0.5, 250), 0);
  assert.equal(clampOffset(-400, 1000, 0.5, 250), -250);
  assert.equal(clampOffset(-100, 1000, 0.5, 250), -100);
});

test("sourceRect: potongan sesuai posisi dan zoom", () => {
  assert.deepEqual(sourceRect(0, 0, 0.5, 250), { sx: 0, sy: 0, size: 500 });
  assert.deepEqual(sourceRect(-250, 0, 0.5, 250), { sx: 500, sy: 0, size: 500 });
  // zoom 2x (skala 1): kotak 250 = 250 piksel asli
  assert.deepEqual(sourceRect(-100, -50, 1, 250), { sx: 100, sy: 50, size: 250 });
});
