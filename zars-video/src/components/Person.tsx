import React from 'react';
import {C} from '../theme';
import {LinGrad} from './Svg';

const limb = {fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};

/** Kepala bertudung tampak depan, tanpa wajah. Titik (0,0) = pangkal leher. */
export const HoodFront: React.FC<{id?: string; hood?: [string, string]}> = ({id = 'hf', hood = ['#F1E4C8', '#B8A57C']}) => (
  <g>
    <defs>
      <LinGrad id={`${id}-h`} stops={[[0, hood[0]], [1, hood[1]]]} />
      <LinGrad id={`${id}-f`} stops={[[0, '#A66E4A'], [0.55, '#C98E65'], [1, '#D9A883']]} />
      <clipPath id={`${id}-c`}><ellipse cx={0} cy={-148} rx={78} ry={92} /></clipPath>
    </defs>
    <path d="M0,-292 C-74,-292 -112,-228 -110,-154 C-108,-96 -102,-48 -84,-8 C-68,28 -30,38 0,38 C30,38 68,28 84,-8 C102,-48 108,-96 110,-154 C112,-228 74,-292 0,-292 Z" fill={`url(#${id}-h)`} />
    <ellipse cx={0} cy={-148} rx={88} ry={102} fill="#8D7A57" />
    <ellipse cx={0} cy={-148} rx={78} ry={92} fill={`url(#${id}-f)`} />
    <g clipPath={`url(#${id}-c)`}>
      <path d="M-90,-150 C-84,-204 -48,-214 -10,-206 C36,-216 84,-200 92,-150 V-300 H-90 Z" fill="#2B2019" />
    </g>
  </g>
);

/** Tokoh tampak depan setengah badan. `arms`: 0 = tangan turun, 1 = terangkat menahan sesuatu di atas kepala. */
export const PersonFront: React.FC<{arms: number; squash?: number; id?: string}> = ({arms, squash = 0, id = 'pf'}) => {
  const y = (a: number, b: number) => a + (b - a) * arms;
  const arm = (s: 1 | -1) => (
    <g>
      <path d={`M${s * 148},104 L${s * y(226, 262)},${y(250, 6)} L${s * y(196, 214)},${y(400, -196)}`} stroke={`url(#${id}-a)`} strokeWidth={72} {...limb} />
      <circle cx={s * y(194, 212)} cy={y(430, -226)} r={33} fill={C.skin} />
    </g>
  );
  return (
    <g transform={`translate(0,${squash * 26}) scale(${1 + squash * 0.05},${1 - squash * 0.07})`}>
      <defs>
        <linearGradient id={`${id}-a`} gradientUnits="userSpaceOnUse" x1={0} y1={-220} x2={0} y2={420}>
          <stop offset={0} stopColor="#F4E8CF" />
          <stop offset={1} stopColor="#A3906A" />
        </linearGradient>
      </defs>
      <path d="M-240,720 C-240,520 -232,190 -108,34 C-64,8 -36,-8 -26,-34 H26 C36,-8 64,8 108,34 C232,190 240,520 240,720 Z" fill={`url(#${id}-a)`} />
      <path d="M-90,330 C-60,300 60,300 90,330 L112,430 H-112 Z" fill="#8D7A57" opacity={0.28} />
      {arm(-1)}
      {arm(1)}
      <HoodFront id={`${id}-hood`} />
      <path d="M-26,34 C-30,60 -28,86 -24,110 M26,34 C30,56 28,76 25,96" stroke="#FBF3E0" strokeWidth={7} {...limb} />
    </g>
  );
};

/** Siluet pesepeda yang lewat di luar jendela. */
export const Cyclist: React.FC<{t: number; color: string}> = ({t, color}) => {
  const a = t * 7;
  const px = Math.cos(a) * 11;
  const py = Math.sin(a) * 11;
  return (
    <g stroke={color} strokeWidth={6} {...limb}>
      <circle cx={-38} cy={0} r={27} strokeWidth={5} />
      <circle cx={38} cy={0} r={27} strokeWidth={5} />
      <path d="M-38,0 L-14,-36 H24 L38,0 M-14,-36 L0,2 L24,-36 M24,-36 L20,-52 H32" />
      <path d={`M-14,-44 L${8 + px * 0.4},${-24 + py * 0.3} L${px},${2 + py}`} strokeWidth={10} />
      <path d={`M-14,-44 L${10 - px * 0.4},${-24 - py * 0.3} L${-px},${2 - py}`} strokeWidth={10} strokeOpacity={0.6} />
      <path d="M-14,-46 L2,-86" strokeWidth={17} />
      <path d="M2,-80 L26,-54" strokeWidth={9} />
      <circle cx={10} cy={-106} r={14} fill={color} stroke="none" />
    </g>
  );
};
