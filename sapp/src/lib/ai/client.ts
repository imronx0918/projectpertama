/**
 * Adapter AI multi-provider: OpenAI-compatible, Anthropic, dan Google Gemini.
 * - Semua panggilan memakai streaming (SSE) agar koneksi tidak timeout dan progres bisa dilaporkan.
 * - Keluaran diminta dalam JSON terstruktur lalu divalidasi dengan zod oleh pemanggil.
 * - Jika tidak ada API key, `getAIClient()` mengembalikan null → generator template lokal dipakai.
 */
import type { EngineName } from "@/lib/types";

export interface GenerateOptions {
  system: string;
  prompt: string;
  maxTokens?: number;
  temperature?: number;
  onProgress?: (chars: number) => void;
  signal?: AbortSignal;
}

export interface AIClient {
  name: Exclude<EngineName, "template">;
  model: string;
  generateText(opts: GenerateOptions): Promise<string>;
}

const env = (k: string, d = "") => (process.env[k] ?? d).trim();
const TIMEOUT = () => Number(env("AI_TIMEOUT_MS", "120000")) || 120000;
const MAX_TOKENS = () => Number(env("AI_MAX_OUTPUT_TOKENS", "8000")) || 8000;

export class AIError extends Error {
  constructor(message: string, public status?: number) {
    super(message);
  }
}

/** Membaca stream SSE dan memanggil `onData` untuk setiap payload `data:`. */
async function readSSE(res: Response, onData: (data: string) => void) {
  if (!res.body) throw new AIError("Respons AI tanpa body");
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx: number;
    while ((idx = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (line.startsWith("data:")) {
        const data = line.slice(5).trim();
        if (data && data !== "[DONE]") onData(data);
      }
    }
  }
  const rest = buf.trim();
  if (rest.startsWith("data:")) {
    const data = rest.slice(5).trim();
    if (data && data !== "[DONE]") onData(data);
  }
}

/** POST + baca stream SSE dengan batas waktu total; timer selalu dibersihkan. */
async function streamPost(url: string, init: RequestInit, onData: (data: string) => void, signal?: AbortSignal) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(new AIError("Batas waktu panggilan AI terlampaui")), TIMEOUT());
  const onAbort = () => ctrl.abort(signal?.reason);
  signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(url, { ...init, method: "POST", signal: ctrl.signal });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new AIError(`HTTP ${res.status}: ${body.slice(0, 300)}`, res.status);
    }
    await readSSE(res, onData);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

function safeJSON(s: string): Record<string, unknown> | null {
  try {
    return JSON.parse(s) as Record<string, unknown>;
  } catch {
    return null;
  }
}

/* ───────────── OpenAI-compatible ───────────── */
function openAIClient(): AIClient {
  const base = env("OPENAI_BASE_URL", "https://api.openai.com/v1").replace(/\/+$/, "");
  const key = env("OPENAI_API_KEY");
  const model = env("OPENAI_MODEL", "gpt-4.1-mini");
  return {
    name: "openai",
    model,
    async generateText({ system, prompt, maxTokens, temperature = 0.6, onProgress, signal }) {
      const run = async (jsonMode: boolean) => {
        const init: RequestInit = {
          headers: { "content-type": "application/json", ...(key ? { authorization: `Bearer ${key}` } : {}) },
          body: JSON.stringify({
            model,
            stream: true,
            temperature,
            max_tokens: maxTokens ?? MAX_TOKENS(),
            ...(jsonMode ? { response_format: { type: "json_object" } } : {}),
            messages: [
              { role: "system", content: system },
              { role: "user", content: prompt },
            ],
          }),
        };
        let out = "";
        await streamPost(`${base}/chat/completions`, init, (data) => {
            const j = safeJSON(data) as { choices?: { delta?: { content?: string } }[] } | null;
            const t = j?.choices?.[0]?.delta?.content;
          if (t) {
            out += t;
            onProgress?.(out.length);
          }
        }, signal);
        return out;
      };
      try {
        return await run(true);
      } catch (e) {
        // Beberapa endpoint kompatibel tidak mendukung response_format → ulangi tanpa JSON mode.
        if (e instanceof AIError && e.status === 400 && /response_format|json/i.test(e.message)) return run(false);
        throw e;
      }
    },
  };
}

/* ───────────── Anthropic ───────────── */
function anthropicClient(): AIClient {
  const key = env("ANTHROPIC_API_KEY");
  const model = env("ANTHROPIC_MODEL", "claude-sonnet-5-5");
  const base = env("ANTHROPIC_BASE_URL", "https://api.anthropic.com").replace(/\/+$/, "");
  return {
    name: "anthropic",
    model,
    async generateText({ system, prompt, maxTokens, temperature = 0.6, onProgress, signal }) {
      const init: RequestInit = {
        headers: {
          "content-type": "application/json",
          "x-api-key": key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: maxTokens ?? MAX_TOKENS(),
          temperature,
          stream: true,
          system,
          messages: [{ role: "user", content: prompt }],
        }),
      };
      let out = "";
      await streamPost(`${base}/v1/messages`, init, (data) => {
          const j = safeJSON(data) as { type?: string; delta?: { type?: string; text?: string }; error?: { message?: string } } | null;
          if (j?.type === "error") throw new AIError(j.error?.message ?? "Anthropic stream error");
          if (j?.type === "content_block_delta" && j.delta?.type === "text_delta" && j.delta.text) {
            out += j.delta.text;
            onProgress?.(out.length);
          }
      }, signal);
      return out;
    },
  };
}

/* ───────────── Google Gemini ───────────── */
function geminiClient(): AIClient {
  const key = env("GEMINI_API_KEY");
  const model = env("GEMINI_MODEL", "gemini-2.5-flash");
  return {
    name: "gemini",
    model,
    async generateText({ system, prompt, maxTokens, temperature = 0.6, onProgress, signal }) {
      const init: RequestInit = {
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: maxTokens ?? MAX_TOKENS(), temperature },
        }),
      };
      let out = "";
      await streamPost(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        init,
        (data) => {
          const j = safeJSON(data) as { candidates?: { content?: { parts?: { text?: string }[] } }[] } | null;
          const t = j?.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("");
          if (t) {
            out += t;
            onProgress?.(out.length);
          }
        },
        signal,
      );
      return out;
    },
  };
}

/** Pilih provider berdasarkan AI_PROVIDER dan API key yang tersedia. null = mode template. */
export function getAIClient(): AIClient | null {
  const pref = env("AI_PROVIDER", "auto").toLowerCase();
  const has = {
    openai: !!env("OPENAI_API_KEY") || (pref === "openai" && !!env("OPENAI_BASE_URL")),
    anthropic: !!env("ANTHROPIC_API_KEY"),
    gemini: !!env("GEMINI_API_KEY"),
  };
  if (pref === "template") return null;
  if (pref === "openai" && has.openai) return openAIClient();
  if (pref === "anthropic" && has.anthropic) return anthropicClient();
  if (pref === "gemini" && has.gemini) return geminiClient();
  if (has.openai) return openAIClient();
  if (has.anthropic) return anthropicClient();
  if (has.gemini) return geminiClient();
  return null;
}

export function engineInfo(): { engine: EngineName; model: string } {
  const c = getAIClient();
  return c ? { engine: c.name, model: c.model } : { engine: "template", model: "generator-template-lokal" };
}

/** Ambil objek JSON dari teks keluaran model (menangani code fence & teks pembuka). */
export function extractJSON(text: string): unknown {
  let t = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/i, "");
  const start = t.search(/[{[]/);
  if (start > 0) t = t.slice(start);
  const lastObj = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
  if (lastObj >= 0) t = t.slice(0, lastObj + 1);
  try {
    return JSON.parse(t);
  } catch {
    const repaired = t.replace(/,\s*([}\]])/g, "$1").replace(/[\u0000-\u001f]/g, (c) => (c === "\n" || c === "\t" ? " " : ""));
    return JSON.parse(repaired);
  }
}
