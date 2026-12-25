import {
  Bell, Bike, BookOpen, Flame, Gamepad2, Hash, Heart, LucideIcon, Mail, MessageCircle, Mountain, Music2, Newspaper, Play, Send,
  ShoppingBag, Soup, Star, ThumbsUp, Trophy, Tv, Video, Zap,
} from 'lucide-react';
import React from 'react';
import {C, FONT} from '../theme';
import {mix, rnd} from '../lib/anim';
import {LinGrad} from './Svg';

export const PHONE_W = 520;
export const PHONE_H = 1060;
const INSET = 17;
const SCREEN_W = PHONE_W - INSET * 2;
export const SCREEN_H = PHONE_H - INSET * 2;

type Post = {bg: [string, string]; icon: LucideIcon; tag?: string; blob: string};

/** Warna konten sengaja diredam supaya tetap satu keluarga dengan palet malam. */
const POSTS: Post[] = [
  {bg: ['#D9836B', '#8F3F45'], icon: Flame, tag: 'VIRAL', blob: '#F2B28F'},
  {bg: ['#5F8FB0', '#274B68'], icon: Mountain, blob: '#A8D0DF'},
  {bg: ['#D6A651', '#8D5A28'], icon: Soup, blob: '#F4D999'},
  {bg: ['#7C70B8', '#3B3470'], icon: Music2, blob: '#B9AFE6'},
  {bg: ['#C46F8F', '#6C2F52'], icon: ShoppingBag, tag: 'SALE', blob: '#EBB0C6'},
  {bg: ['#4C9C88', '#1C5247'], icon: Gamepad2, blob: '#9ED6C6'},
  {bg: ['#C25E50', '#6A2830'], icon: Newspaper, tag: 'LIVE', blob: '#EAA79A'},
  {bg: ['#6C9BA6', '#2D4E5C'], icon: Tv, blob: '#B5D4DB'},
];

const PostView: React.FC<{i: number; y: number}> = ({i, y}) => {
  const p = POSTS[((i % POSTS.length) + POSTS.length) % POSTS.length];
  const Icon = p.icon;
  const id = `post${((i % POSTS.length) + POSTS.length) % POSTS.length}`;
  return (
    <g transform={`translate(0,${y})`}>
      <defs>
        <LinGrad id={id} stops={[[0, p.bg[0]], [1, p.bg[1]]]} />
      </defs>
      <rect width={SCREEN_W} height={SCREEN_H + 1} fill={`url(#${id})`} />
      <circle cx={SCREEN_W * 0.46} cy={SCREEN_H * 0.42} r={172} fill={p.blob} opacity={0.24} />
      <circle cx={SCREEN_W * 0.46} cy={SCREEN_H * 0.42} r={118} fill={p.blob} opacity={0.34} />
      <Icon x={SCREEN_W * 0.46 - 74} y={SCREEN_H * 0.42 - 74} width={148} height={148} color="#FFFDF6" strokeWidth={1.5} />
      {p.tag ? (
        <g transform="translate(32,112)">
          <rect width={p.tag.length * 21 + 34} height={46} rx={12} fill="#FFFDF6" />
          <text x={17} y={33} fontFamily={FONT.sans} fontWeight={800} fontSize={27} fill={p.bg[1]}>{p.tag}</text>
        </g>
      ) : null}
      <g transform={`translate(${SCREEN_W - 74},${SCREEN_H * 0.5})`} opacity={0.95}>
        <circle cx={24} cy={0} r={27} fill="#FFFDF6" />
        <circle cx={24} cy={0} r={22} fill={p.blob} />
        <Heart x={2} y={54} width={44} height={44} color="#FFFDF6" fill="#FFFDF6" />
        <MessageCircle x={2} y={132} width={44} height={44} color="#FFFDF6" fill="#FFFDF6" />
        <Send x={4} y={212} width={40} height={40} color="#FFFDF6" fill="#FFFDF6" />
      </g>
      <g transform={`translate(32,${SCREEN_H - 170})`} fill="#FFFDF6">
        <rect width={168} height={20} rx={10} />
        <rect y={38} width={286} height={14} rx={7} opacity={0.75} />
        <rect y={64} width={214} height={14} rx={7} opacity={0.75} />
      </g>
    </g>
  );
};

/** Layar HP. `scroll` dalam satuan postingan; `blur` = kabur vertikal akibat geseran cepat. */
export const Feed: React.FC<{scroll: number; blur?: number; clock?: string}> = ({scroll, blur = 0, clock}) => {
  const k = Math.floor(scroll);
  return (
    <g>
      <defs>
        <filter id="vblur" x="-5%" y="-20%" width="110%" height="140%">
          <feGaussianBlur stdDeviation={`0 ${blur.toFixed(1)}`} />
        </filter>
      </defs>
      <g filter={blur > 1 ? 'url(#vblur)' : undefined}>
        {[k - 1, k, k + 1, k + 2].map((i) => (
          <PostView key={i} i={i} y={(i - scroll) * SCREEN_H} />
        ))}
      </g>
      {clock ? (
        <text x={62} y={52} fontFamily={FONT.sans} fontWeight={700} fontSize={29} fill="#FFFDF6" style={{fontVariantNumeric: 'tabular-nums'}}>
          {clock}
        </text>
      ) : null}
      <g transform={`translate(${SCREEN_W - 106},30)`} fill="#FFFDF6">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={i * 8} y={18 - i * 5} width={5.5} height={6 + i * 5} rx={2} />
        ))}
        <rect x={42} y={3} width={42} height={21} rx={6} fill="none" stroke="#FFFDF6" strokeWidth={3} />
        <rect x={47} y={8} width={mix(30, 7, Math.min(1, scroll / 16))} height={11} rx={3} />
      </g>
    </g>
  );
};

/** Badan HP tampak depan. Titik (0,0) = pusat HP. */
export const PhoneFront: React.FC<{children?: React.ReactNode; glow?: number; id?: string}> = ({children, glow = 1, id = 'hp'}) => (
  <g transform={`translate(${-PHONE_W / 2},${-PHONE_H / 2})`}>
    <defs>
      <clipPath id={`${id}-clip`}>
        <rect width={SCREEN_W} height={SCREEN_H} rx={62} />
      </clipPath>
      <LinGrad id={`${id}-rim`} x1={0} y1={0} x2={1} y2={1} stops={[[0, '#7FA79E'], [0.3, '#1E3A35'], [0.7, '#142925'], [1, '#5F857C']]} />
    </defs>
    <rect x={-5} y={-5} width={PHONE_W + 10} height={PHONE_H + 10} rx={83} fill={`url(#${id}-rim)`} />
    <rect width={PHONE_W} height={PHONE_H} rx={78} fill="#050B0A" />
    <g transform={`translate(${INSET},${INSET})`} clipPath={`url(#${id}-clip)`}>
      <rect width={SCREEN_W} height={SCREEN_H} fill="#0A1614" />
      <g opacity={glow}>{children}</g>
    </g>
    <rect x={PHONE_W / 2 - 66} y={34} width={132} height={36} rx={18} fill="#050B0A" />
  </g>
);

/** HP tampak belakang (saat digenggam tokoh atau ditelungkupkan). Titik (0,0) = pusat. */
export const PhoneBack: React.FC<{w?: number; h?: number; body?: string; edge?: string; id?: string}> = ({
  w = 190,
  h = 330,
  body = '#16302B',
  edge = '#4D7A70',
  id = 'back',
}) => (
  <g transform={`translate(${-w / 2},${-h / 2})`}>
    <defs>
      <LinGrad id={`${id}-b`} x1={0} y1={0} x2={1} y2={1} stops={[[0, '#2B5049'], [0.5, body], [1, '#0B1B18']]} />
    </defs>
    <rect x={-3} y={-3} width={w + 6} height={h + 6} rx={w * 0.17} fill={edge} />
    <rect width={w} height={h} rx={w * 0.155} fill={`url(#${id}-b)`} />
    <rect x={w * 0.09} y={w * 0.09} width={w * 0.42} height={w * 0.42} rx={w * 0.11} fill="#0A1815" opacity={0.75} />
    {[[0.2, 0.2], [0.4, 0.2], [0.2, 0.4]].map(([a, b], i) => (
      <g key={i}>
        <circle cx={w * a} cy={w * b} r={w * 0.066} fill="#050B0A" />
        <circle cx={w * a} cy={w * b} r={w * 0.038} fill="#26443E" />
        <circle cx={w * a - w * 0.014} cy={w * b - w * 0.014} r={w * 0.012} fill="#9ED0C3" />
      </g>
    ))}
    <circle cx={w * 0.4} cy={w * 0.4} r={w * 0.028} fill="#D9E8E2" opacity={0.8} />
  </g>
);

const CLUTTER: LucideIcon[] = [
  Heart, Bell, MessageCircle, Play, Hash, Flame, Mail, ShoppingBag, Video, Star, ThumbsUp, Music2, Zap, Newspaper, Gamepad2, Trophy, Tv, Bike, BookOpen,
];
const CLUTTER_BG = ['#D9836B', '#5F8FB0', '#D6A651', '#7C70B8', '#C46F8F', '#4C9C88', '#C25E50', '#6C9BA6'];

/** Satu keping notifikasi/ikon yang memenuhi kepala. */
export const ClutterChip: React.FC<{i: number; s: number}> = ({i, s}) => {
  const Icon = CLUTTER[i % CLUTTER.length];
  const bg = CLUTTER_BG[Math.floor(rnd(`cb${i}`) * CLUTTER_BG.length)];
  return (
    <g>
      <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.27} fill={bg} />
      <rect x={-s / 2} y={-s / 2} width={s} height={s * 0.5} rx={s * 0.27} fill="#fff" opacity={0.1} />
      <Icon x={-s * 0.29} y={-s * 0.29} width={s * 0.58} height={s * 0.58} color="#FFFDF6" strokeWidth={2.4} />
      {i % 4 === 0 ? <circle cx={s * 0.42} cy={-s * 0.42} r={s * 0.17} fill="#FF5A4F" stroke={C.night} strokeWidth={3} /> : null}
    </g>
  );
};
