import {useLayoutEffect} from 'react';
import {useCurrentFrame} from 'remotion';

/** Hanya aktif saat `npm run cek`: melaporkan posisi setiap teks yang terlihat di frame ini. */
export const CekTataLetak: React.FC = () => {
  const frame = useCurrentFrame();
  useLayoutEffect(() => {
    const boxes: (string | number)[][] = [];
    document.querySelectorAll<HTMLElement>('[data-teks]').forEach((el) => {
      let opacity = 1;
      let clip: DOMRect | null = null;
      for (let n: Element | null = el; n; n = n.parentElement) {
        const s = getComputedStyle(n);
        opacity *= Number(s.opacity);
        if (n !== el && !clip && s.overflow === 'hidden' && n instanceof HTMLElement && n.offsetWidth < 1080) clip = n.getBoundingClientRect();
      }
      if (opacity < 0.35) return;
      // satu kotak per baris, supaya teks yang membungkus baris tidak dianggap menumpuk
      for (const r of el.getClientRects()) {
        if (r.width < 1) continue;
        const cut = clip ? Math.max(clip.left - r.left, r.right - clip.right, 0) : 0;
        boxes.push([el.dataset.teks ?? '', (el.textContent ?? '').trim(), ...[r.left, r.top, r.right, r.bottom, cut].map(Math.round), Number(opacity.toFixed(2))]);
      }
    });
    console.log(`CEK ${JSON.stringify({frame, boxes})}`);
  }, [frame]);
  return null;
};
