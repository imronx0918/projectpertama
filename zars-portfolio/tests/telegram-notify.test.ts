import { test } from "node:test";
import assert from "node:assert/strict";
import { newOrderText, notifyAdmin } from "../src/lib/telegram";

test("notifyAdmin: tanpa token tidak memanggil fetch", async () => {
  delete process.env.TELEGRAM_BOT_TOKEN;
  const orig = globalThis.fetch;
  let called = false;
  globalThis.fetch = (async () => ((called = true), new Response("{}"))) as typeof fetch;
  await notifyAdmin("x");
  globalThis.fetch = orig;
  assert.equal(called, false);
});

test("notifyAdmin: kirim ke chat yang benar dan menelan galat jaringan", async () => {
  process.env.TELEGRAM_BOT_TOKEN = "123:abc";
  process.env.TELEGRAM_CHAT_ID = "42";
  const orig = globalThis.fetch;
  const calls: { url: string; body: string }[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: String(init.body) });
    throw new Error("jaringan putus");
  }) as unknown as typeof fetch;
  await notifyAdmin("halo"); // tidak boleh melempar
  globalThis.fetch = orig;
  delete process.env.TELEGRAM_BOT_TOKEN;
  assert.equal(calls[0]!.url, "https://api.telegram.org/bot123:abc/sendMessage");
  assert.deepEqual(JSON.parse(calls[0]!.body).chat_id, "42");
});

test("newOrderText: transfer manual memberi instruksi cek mutasi", () => {
  const t = newOrderText({ code: "ZRS-1", total: 75000, buyerName: "Budi", buyerWhatsapp: "0812", paymentMethod: "MANUAL" }, [{ title: "Undangan Klasik — Hemat", addons: JSON.stringify([{ id: "k", name: "Layanan Kilat", price: 35000 }]) }]);
  assert.match(t, /ZRS-1/);
  assert.match(t, /Rp75\.000/);
  assert.match(t, /tandai lunas/);
  assert.match(t, /\+ Layanan Kilat \(Rp35\.000\)/);
});
