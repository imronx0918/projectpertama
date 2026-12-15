"use client";
import { createContext, useContext, useRef, type ElementType } from "react";
import { cn } from "@/lib/cn";

export type Path = (string | number)[];
interface EditApi {
  editable: boolean;
  set: (path: Path, value: unknown) => void;
}
const EditCtx = createContext<EditApi>({ editable: false, set: () => {} });

export function EditProvider({ editable, onSet, children }: { editable: boolean; onSet: (path: Path, value: unknown) => void; children: React.ReactNode }) {
  return <EditCtx.Provider value={{ editable, set: onSet }}>{children}</EditCtx.Provider>;
}

export const useEdit = () => useContext(EditCtx);

/** Teks yang bisa diklik & disunting langsung (inline edit). Disimpan saat blur. */
export function T({ p, v, as, className, num = false }: { p: Path; v: string | number | undefined | null; as?: ElementType; className?: string; num?: boolean }) {
  const { editable, set } = useEdit();
  const Tag = (as ?? "span") as ElementType;
  const ref = useRef<HTMLElement>(null);
  const text = v == null ? "" : String(v);
  if (!editable) return <Tag className={cn("whitespace-pre-line", className)}>{text}</Tag>;
  return (
    <Tag
      ref={ref}
      className={cn("whitespace-pre-line", className)}
      data-editable="true"
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      title="Klik untuk menyunting"
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === "Escape") (e.currentTarget as HTMLElement).blur();
      }}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const nv = e.currentTarget.innerText.replace(/ /g, " ").trim();
        if (nv === text.trim()) return;
        if (num) {
          const n = Number(nv.replace(/[^\d.-]/g, ""));
          if (!Number.isFinite(n)) {
            e.currentTarget.innerText = text;
            return;
          }
          set(p, n);
        } else set(p, nv);
      }}
    >
      {text}
    </Tag>
  );
}

/** Daftar butir (ul/ol) yang tiap butirnya dapat disunting. */
export function L({ p, items, ordered = false }: { p: Path; items: string[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={ordered ? "n" : "b"}>
      {items.map((it, i) => (
        <li key={i}>
          <T p={[...p, i]} v={it} />
        </li>
      ))}
    </Tag>
  );
}

export function setIn<T>(obj: T, path: Path, value: unknown): T {
  if (!path.length) return value as T;
  const [k, ...rest] = path;
  const src = (obj ?? (typeof k === "number" ? [] : {})) as Record<string | number, unknown>;
  const clone = (Array.isArray(src) ? [...src] : { ...src }) as Record<string | number, unknown>;
  clone[k] = setIn(src[k], rest, value);
  return clone as T;
}
