import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { detectImageType, MAX_UPLOAD_BYTES, UPLOAD_FOLDERS, UPLOAD_ROOT } from "@/lib/uploads";

export const runtime = "nodejs";

/** POST multipart/form-data { file, folder: "projects" | "profile" } → { url } */
export async function POST(req: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Body harus multipart/form-data" }, { status: 400 });
  }

  const file = form.get("file");
  const folder = String(form.get("folder") ?? "projects");
  if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
  if (!(UPLOAD_FOLDERS as readonly string[]).includes(folder)) {
    return NextResponse.json({ error: "Folder tidak valid" }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: `Ukuran file maksimal ${MAX_UPLOAD_BYTES / 1024 / 1024} MB` }, { status: 413 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = detectImageType(bytes); // SVG sengaja ditolak (risiko XSS)
  if (!ext) {
    return NextResponse.json({ error: "Format harus JPG, PNG, WEBP, atau GIF" }, { status: 415 });
  }

  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  const dir = path.join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);

  return NextResponse.json({ url: `/uploads/${folder}/${name}` }, { status: 201 });
}
