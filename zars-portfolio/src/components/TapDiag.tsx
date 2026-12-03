"use client";

import { useEffect } from "react";

// shortcut: diagnosis ketukan sementara, aktif hanya dengan ?diag=1 (bertahan per tab) — hapus setelah bug HP selesai.
const desc = (el: Element | null) => {
  if (!el) return "null";
  const a = el.closest("a");
  return `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").slice(0, 50)}${a ? ` [a ${a.getAttribute("href")}]` : ""}`;
};

export function TapDiag() {
  useEffect(() => {
    try {
      if (new URLSearchParams(location.search).has("diag")) sessionStorage.setItem("diag", "1");
      if (sessionStorage.getItem("diag") !== "1") return;
    } catch {
      return;
    }
    const send = (o: object) => navigator.sendBeacon("/api/diag", JSON.stringify({ path: location.pathname, w: innerWidth, ...o }));
    send({ ev: "mulai", hover: matchMedia("(hover: hover)").matches, fine: matchMedia("(pointer: fine)").matches });
    const onDown = (e: PointerEvent) => {
      const atas = document.elementFromPoint(e.clientX, e.clientY);
      send({ ev: "pointerdown", type: e.pointerType, target: desc(e.target as Element), atas: desc(atas), x: Math.round(e.clientX), y: Math.round(e.clientY) });
    };
    const onClick = (e: MouseEvent) => {
      const before = location.href;
      setTimeout(() => send({ ev: "click", target: desc(e.target as Element), dicegah: e.defaultPrevented }), 0);
      setTimeout(() => send({ ev: "1,5 dtk setelah klik", pindah: location.href !== before, url: location.pathname }), 1500);
    };
    const onCancel = (e: PointerEvent) => send({ ev: "pointercancel", target: desc(e.target as Element) });
    const onErr = (e: ErrorEvent) => send({ ev: "error", msg: String(e.message).slice(0, 300) });
    const onRej = (e: PromiseRejectionEvent) => send({ ev: "rejection", msg: String(e.reason).slice(0, 300) });
    addEventListener("pointerdown", onDown, true);
    addEventListener("pointercancel", onCancel, true);
    addEventListener("click", onClick, true);
    addEventListener("error", onErr);
    addEventListener("unhandledrejection", onRej);
    return () => {
      removeEventListener("pointerdown", onDown, true);
      removeEventListener("pointercancel", onCancel, true);
      removeEventListener("click", onClick, true);
      removeEventListener("error", onErr);
      removeEventListener("unhandledrejection", onRej);
    };
  }, []);
  return null;
}
