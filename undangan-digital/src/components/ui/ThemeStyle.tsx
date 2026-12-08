import { themeCssVars, type ThemeKey } from "@/config/themes";

/** Menyuntikkan variabel warna tema ke :root (SSR, tanpa kedipan warna). */
export function ThemeStyle({ theme }: { theme: ThemeKey }) {
  const vars = themeCssVars(theme);
  const css = `:root{${Object.entries(vars)
    .map(([k, v]) => `${k}:${v};`)
    .join("")}}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
