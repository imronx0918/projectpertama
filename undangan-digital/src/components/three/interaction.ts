/**
 * Status interaksi bersama antara DOM dan scene 3D.
 * Disimpan sebagai objek mutable (bukan state React) agar useFrame bisa
 * membacanya setiap frame tanpa memicu render ulang.
 */
export const interaction = {
  /** Progres scroll halaman 0..1 */
  scroll: 0,
  /** Kecepatan scroll (dihaluskan) untuk efek "goyang" ornamen. */
  velocity: 0,
  /** Arah kursor / kemiringan HP, -1..1 */
  pointerX: 0,
  pointerY: 0,
  /** true setelah tombol "Buka Undangan" ditekan → kamera zoom masuk. */
  opened: false,
};

let lastY = 0;
let lastT = 0;

function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const y = window.scrollY;
  interaction.scroll = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
  const now = performance.now();
  const dt = Math.max(16, now - lastT);
  interaction.velocity = Math.max(-3, Math.min(3, ((y - lastY) / dt) * 0.6));
  lastY = y;
  lastT = now;
}

function onPointer(e: PointerEvent) {
  interaction.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
  interaction.pointerY = -((e.clientY / window.innerHeight) * 2 - 1);
}

function onOrientation(e: DeviceOrientationEvent) {
  if (e.gamma == null || e.beta == null) return;
  interaction.pointerX = Math.max(-1, Math.min(1, e.gamma / 30));
  interaction.pointerY = Math.max(-1, Math.min(1, (45 - e.beta) / 30));
}

/** Pasang listener scroll, kursor, dan giroskop. Mengembalikan fungsi pembersih. */
export function attachInteraction(): () => void {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointer, { passive: true });
  window.addEventListener("deviceorientation", onOrientation, { passive: true });
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("pointermove", onPointer);
    window.removeEventListener("deviceorientation", onOrientation);
  };
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<"granted" | "denied"> };

/** iOS 13+ butuh izin giroskop dari gestur pengguna (dipanggil saat "Buka Undangan"). */
export async function requestGyroPermission(): Promise<void> {
  try {
    const Ctor = (typeof DeviceOrientationEvent !== "undefined" ? DeviceOrientationEvent : undefined) as
      | OrientationCtor
      | undefined;
    if (Ctor?.requestPermission) await Ctor.requestPermission();
  } catch {
    // Izin ditolak: ornamen tetap bereaksi terhadap sentuhan & scroll.
  }
}
