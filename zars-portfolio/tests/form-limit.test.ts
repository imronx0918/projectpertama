import assert from "node:assert/strict";
import { test } from "node:test";
import { formDataLimited } from "../src/lib/form-limit";

const req = (fd: FormData, dropLength = false) => {
  const r = new Request("http://x/", { method: "POST", body: fd });
  if (!dropLength) return r;
  // Body tanpa Content-Length (chunked): batas harus tetap berlaku saat membaca.
  return new Request("http://x/", { method: "POST", body: r.body, headers: { "content-type": r.headers.get("content-type")! }, duplex: "half" } as RequestInit);
};
const withFile = (bytes: number) => {
  const fd = new FormData();
  fd.set("id", "abc");
  fd.set("file", new File([new Uint8Array(bytes)], "a.jpg", { type: "image/jpeg" }));
  return fd;
};

test("form kecil terbaca utuh", async () => {
  const fd = await formDataLimited(req(withFile(1000)), 10_000);
  assert.ok(fd instanceof FormData);
  assert.equal(fd.get("id"), "abc");
  assert.equal((fd.get("file") as File).size, 1000);
});

test("melebihi batas ditolak, dengan maupun tanpa Content-Length", async () => {
  assert.equal(await formDataLimited(req(withFile(50_000)), 10_000), "too_large");
  assert.equal(await formDataLimited(req(withFile(50_000), true), 10_000), "too_large");
});

test("body bukan multipart → null", async () => {
  assert.equal(await formDataLimited(new Request("http://x/", { method: "POST", body: "halo", headers: { "content-type": "text/plain" } }), 10_000), null);
});
