import { test } from "node:test";
import assert from "node:assert/strict";
import { parseJsonList } from "../src/lib/json-list";

test("parseJsonList: array string valid", () => {
  assert.deepEqual(parseJsonList('["/uploads/projects/a.jpg","/uploads/projects/b.png"]'), ["/uploads/projects/a.jpg", "/uploads/projects/b.png"]);
});

test("parseJsonList: rusak / bukan array / null → kosong", () => {
  assert.deepEqual(parseJsonList("bukan json"), []);
  assert.deepEqual(parseJsonList('{"a":1}'), []);
  assert.deepEqual(parseJsonList(null), []);
});

test("parseJsonList: buang elemen bukan string & string kosong", () => {
  assert.deepEqual(parseJsonList('["a", 3, "", null, "b"]'), ["a", "b"]);
});
