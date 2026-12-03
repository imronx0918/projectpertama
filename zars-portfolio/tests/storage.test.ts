import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { detectFileType } from "../src/lib/file-type";
import { STORAGE_ROOT, storagePath } from "../src/lib/storage";

const b = (s: string) => new TextEncoder().encode(s.padEnd(16, " "));

test("detectFileType: PDF dari magic bytes", () => {
  assert.equal(detectFileType(b("%PDF-1.7\n%âãÏÓ")), "pdf");
});

test("detectFileType: skrip PHP berkedok .png → null; gambar tetap dikenali", () => {
  assert.equal(detectFileType(b("<?php system($_GET['c']);")), null);
  assert.equal(detectFileType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])), "png");
  assert.equal(detectFileType(new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])), "jpg");
});

test("storagePath: hanya nama berkas aman di dalam storage/<sub>", () => {
  assert.equal(storagePath("products", "abc_123.pdf"), path.join(STORAGE_ROOT, "products", "abc_123.pdf"));
  assert.equal(storagePath("products", "../.env"), null);
  assert.equal(storagePath("briefs", "a/b.pdf"), null);
  assert.equal(storagePath("products", ""), null);
});
