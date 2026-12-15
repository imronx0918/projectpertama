// Menghasilkan prisma/schema.mysql.prisma dari prisma/schema.prisma:
//  - provider "sqlite" → "mysql"
//  - komentar `// @db.Xxx(...)` di akhir baris field diaktifkan menjadi native type.
// Pemakaian: npm run db:mysql-schema && npx prisma db push --schema prisma/schema.mysql.prisma
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const dir = path.dirname(fileURLToPath(import.meta.url));
const src = path.join(dir, "..", "prisma", "schema.prisma");
const out = path.join(dir, "..", "prisma", "schema.mysql.prisma");

let schema = readFileSync(src, "utf8");
schema = schema.replace(/provider\s*=\s*"sqlite"/, 'provider = "mysql"');
let count = 0;
schema = schema
  .split("\n")
  .map((line) => {
    const m = line.match(/^(\s*\w+\s+.*?)\s*\/\/\s*(@db\.\w+(?:\([^)]*\))?)\s*$/);
    if (!m || line.trim().startsWith("//")) return line;
    count++;
    return `${m[1]} ${m[2]}`;
  })
  .join("\n");
schema = "// FILE DIHASILKAN OTOMATIS oleh scripts/make-mysql-schema.mjs — jangan edit manual.\n" + schema;
writeFileSync(out, schema);
console.log(`✔ ${path.relative(process.cwd(), out)} dibuat (${count} native type diaktifkan).`);
