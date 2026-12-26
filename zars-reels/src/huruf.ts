import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

/** Font lokal di public/fonts supaya hasil render tidak bergantung pada koneksi internet. */
const muat = (family: string, berkas: string, weight: string, style = "normal") =>
  loadFont({ family, url: staticFile(`fonts/${berkas}`), weight, style, format: "woff2" });

export const hurufSiap = Promise.all([
  muat("Plus Jakarta Sans", "PlusJakartaSans.woff2", "200 800"),
  muat("Fraunces", "Fraunces-Italic.woff2", "100 900", "italic"),
  muat("Amiri", "Amiri-Bold.woff2", "700"),
]);
