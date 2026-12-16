/**
 * Muat .env untuk skrip CLI (tsx). Next.js memuat .env sendiri, tetapi Prisma Client hanya memuatnya
 * bila .env sudah ada saat `prisma generate` — pada instalasi baru, postinstall berjalan sebelum
 * `.env` disalin. Variabel yang sudah ada di environment tidak ditimpa.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const file = path.resolve(__dirname, "..", ".env");
if (existsSync(file)) {
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
}
