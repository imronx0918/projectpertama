import { Star } from "lucide-react";

/** Bintang baca-saja, dibulatkan ke bintang terdekat. */
export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  const n = Math.round(value);
  return (
    <span className="inline-flex" role="img" aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} className={i <= n ? "fill-amber-400 text-amber-400" : "text-slate-600"} aria-hidden />
      ))}
    </span>
  );
}
