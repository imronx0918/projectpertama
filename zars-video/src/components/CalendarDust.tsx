import React, {useLayoutEffect, useRef} from 'react';
import {C, FONT} from '../theme';
import {clamp, mix, rnd} from '../lib/anim';

const W = 600;
const H = 690;
const CELL = 6;
const PAD_X = 420;
const PAD_Y = 420;

/** Lembar kalender digambar sekali ke kanvas tersembunyi, lalu dipecah jadi butiran warna aslinya. */
const drawPage = (): HTMLCanvasElement => {
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d')!;
  const paper = g.createLinearGradient(0, 0, 0, H);
  paper.addColorStop(0, '#FBF4E3');
  paper.addColorStop(1, '#E9DABB');
  g.fillStyle = paper;
  g.beginPath();
  g.roundRect(0, 0, W, H, 44);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = C.emerald;
  g.fillRect(0, 0, W, 148);
  g.restore();
  g.textAlign = 'center';
  g.fillStyle = C.paper;
  g.font = `700 46px ${FONT.sans}`;
  g.letterSpacing = '9px';
  g.fillText('DESEMBER', W / 2 + 4, 102);
  g.letterSpacing = '-16px';
  g.fillStyle = C.ink;
  g.font = `800 340px ${FONT.sans}`;
  g.fillText('26', W / 2 - 8, 484);
  g.letterSpacing = '0px';
  g.fillStyle = C.goldDeep;
  g.font = `800 82px ${FONT.sans}`;
  g.fillText('Sabtu', W / 2, 608);
  g.fillStyle = 'rgba(0,0,0,0.35)';
  for (const x of [150, W - 150]) {
    g.beginPath();
    g.arc(x, 30, 13, 0, 7);
    g.fill();
  }
  return cv;
};

type Cell = {x: number; y: number; c: string; at: number; vx: number; vy: number; spin: number; life: number};
let cache: {page: HTMLCanvasElement; cells: Cell[]} | null = null;

const build = () => {
  if (cache) return cache;
  const page = drawPage();
  const px = page.getContext('2d')!.getImageData(0, 0, W, H).data;
  const cells: Cell[] = [];
  for (let y = 0; y < H; y += CELL) {
    for (let x = 0; x < W; x += CELL) {
      const k = (Math.min(H - 1, y + 3) * W + Math.min(W - 1, x + 3)) * 4;
      if (px[k + 3] < 40) continue;
      const i = y * W + x;
      // tepian yang luruh bergerigi: gelombang besar + acak halus
      const wave = 0.1 * Math.sin(y * 0.021) + 0.07 * Math.sin(y * 0.057 + 2) + rnd(`d${i}`) * 0.2;
      cells.push({
        x,
        y,
        c: `rgb(${px[k]},${px[k + 1]},${px[k + 2]})`,
        at: clamp(1 - (x / W) * 0.72 - (1 - y / H) * 0.1 - 0.09 + wave * 0.62 - 0.06, 0, 1),
        vx: rnd(`vx${i}`, 210, 560),
        vy: rnd(`vy${i}`, -330, -40),
        spin: rnd(`sp${i}`, 0, 6.28),
        life: rnd(`lf${i}`, 0.55, 1.25),
      });
    }
  }
  cache = {page, cells};
  return cache;
};

/** `t` detik global; halaman luruh di antara `from` dan `to` dan benar-benar habis di `to`. */
export const CalendarDust: React.FC<{t: number; from: number; to: number; left: number; top: number}> = ({t, from, to, left, top}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const g = ref.current?.getContext('2d');
    if (!g) return;
    const {page, cells} = build();
    g.clearRect(0, 0, W + PAD_X * 2, H + PAD_Y * 2);
    g.globalAlpha = 1;
    g.drawImage(page, PAD_X, PAD_Y);
    const span = to - from - 0.28;
    for (const c of cells) {
      const dt = t - (from + c.at * span);
      if (dt <= 0) continue;
      g.clearRect(PAD_X + c.x - 0.5, PAD_Y + c.y - 0.5, CELL + 1, CELL + 1);
    }
    for (const c of cells) {
      const dt = t - (from + c.at * span);
      const p = dt / c.life;
      if (p <= 0 || p >= 1) continue;
      const e = p * p * 0.55 + p * 0.45;
      const x = PAD_X + c.x + c.vx * e * c.life + Math.sin(c.spin + dt * 5) * 16 * p;
      const y = PAD_Y + c.y + c.vy * e * c.life + Math.cos(c.spin + dt * 4) * 12 * p;
      const s = mix(CELL, 1.6, p);
      g.globalAlpha = 1 - p * p;
      g.fillStyle = c.c;
      g.fillRect(x, y, s, s);
    }
    g.globalAlpha = 1;
  }, [t, from, to]);
  return (
    <canvas
      ref={ref}
      width={W + PAD_X * 2}
      height={H + PAD_Y * 2}
      style={{position: 'absolute', left: left - PAD_X, top: top - PAD_Y}}
    />
  );
};

export const PAGE = {w: W, h: H};
