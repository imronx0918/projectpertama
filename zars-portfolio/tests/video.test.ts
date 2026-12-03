import { test } from "node:test";
import assert from "node:assert/strict";
import { youtubeId } from "../src/lib/video";

test("youtubeId: youtu.be & youtube.com/watch & shorts", () => {
  assert.equal(youtubeId("https://youtu.be/abc123XYZ_-"), "abc123XYZ_-");
  assert.equal(youtubeId("https://www.youtube.com/watch?v=abc123XYZ_-&t=10"), "abc123XYZ_-");
  assert.equal(youtubeId("https://youtube.com/shorts/abc123XYZ_-"), "abc123XYZ_-");
});

test("youtubeId: domain lain / id tidak valid / kosong → null", () => {
  assert.equal(youtubeId("https://evil.com/x"), null);
  assert.equal(youtubeId("https://evil.com/watch?v=abc123XYZ_-"), null);
  assert.equal(youtubeId("https://youtu.be/<script>"), null);
  assert.equal(youtubeId("bukan url"), null);
  assert.equal(youtubeId(null), null);
});
