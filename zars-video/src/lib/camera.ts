import {mix} from './anim';

type Pt = {x: number; y: number};

/** Tempatkan titik `focus` pada ilustrasi tepat di titik `screen` pada layar, dengan perbesaran `zoom`. */
export const camera = (focus: Pt, screen: Pt, zoom: number): React.CSSProperties => ({
  transformOrigin: '0 0',
  transform: `translate(${screen.x - focus.x * zoom}px, ${screen.y - focus.y * zoom}px) scale(${zoom})`,
});

export const lerpPt = (a: Pt, b: Pt, p: number): Pt => ({x: mix(a.x, b.x, p), y: mix(a.y, b.y, p)});
