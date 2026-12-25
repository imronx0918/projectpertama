import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DefLembar, Lembar} from '../components/Halaman';
import {Palem} from '../components/Palem';
import {Kinetik} from '../components/Kinetik';
import {Riak, Titik} from '../components/Titik';
import {acak, riak} from '../lib/acak';
import {campur, denyut, gerak, jendela, jepit, kunci, kurva} from '../lib/anim';
import {benangMihrab, khatam, mihrab} from '../lib/bentuk';
import {lintas} from '../lib/lintasan';
import {energi, useDetik} from '../lib/waktu';
import {alfa} from '../lib/warna';
import {FONT, W} from '../theme';
import {CUE, SAAT, UCAP} from '../timeline';

const CX = 540;
const DASAR = 1450;
const LG = 600;
const TG = 742;
const PUSAT = {x: CX, y: 1086};
export const garisGerbang = () => benangMihrab(CX, DASAR, LG, TG);
const LUBANG = mihrab(CX, DASAR, LG, TG);

const DefGerbang: React.FC = () => (
  <defs>
    <pattern id="kisi" width={92} height={92} patternUnits="userSpaceOnUse">
      <path d={khatam(46, 46, 46, 0.765)} fill="none" stroke="#2F8A72" strokeWidth={1.6} opacity={0.42} />
      <path d={khatam(46, 46, 19, 0.765)} fill="#2F8A72" opacity={0.13} />
    </pattern>
    <pattern id="pita" width={26} height={26} patternUnits="userSpaceOnUse">
      <path d="M13 4L22 13L13 22L4 13Z" fill={W.emas} opacity={0.32} />
    </pattern>
    <linearGradient id="dinding" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#07352D" />
      <stop offset="0.45" stopColor="#0D5143" />
      <stop offset="1" stopColor="#052A24" />
    </linearGradient>
    <radialGradient id="dindingCahaya" cx={CX} cy={1050} r={900} gradientUnits="userSpaceOnUse">
      <stop offset="0.3" stopColor="#BFE3C0" stopOpacity={0.17} />
      <stop offset="1" stopColor="#BFE3C0" stopOpacity={0} />
    </radialGradient>
    <clipPath id="klipGerbang"><path d={LUBANG} /></clipPath>
    <DefLembar />
  </defs>
);

/** Dinding bermotif kisi dengan lubang mihrab; kamera berjalan menembusnya. */
const Dinding: React.FC = () => (
  <g>
    <path d={`M-1400 -900H2480V3200H-1400Z${LUBANG}`} fillRule="evenodd" fill="url(#dinding)" />
    <path d={`M-1400 -900H2480V3200H-1400Z${LUBANG}`} fillRule="evenodd" fill="url(#kisi)" />
    <path d={`M-1400 -900H2480V3200H-1400Z${LUBANG}`} fillRule="evenodd" fill="url(#dindingCahaya)" />
    <path d={`${mihrab(CX, DASAR, LG + 92, TG + 64)}${LUBANG}`} fillRule="evenodd" fill="#0A4338" />
    <path d={`${mihrab(CX, DASAR, LG + 92, TG + 64)}${LUBANG}`} fillRule="evenodd" fill="url(#pita)" />
    <path d={mihrab(CX, DASAR, LG + 92, TG + 64)} fill="none" stroke={W.emas} strokeWidth={2.6} opacity={0.75} />
    <path d={mihrab(CX, DASAR, LG + 118, TG + 84)} fill="none" stroke={W.emas} strokeWidth={1.2} opacity={0.4} />
    <path d={LUBANG} fill="none" stroke={W.emasTerang} strokeWidth={5} />
  </g>
);

const bintang = (() => {
  const r = acak(31);
  return new Array(46).fill(0).map(() => ({x: 240 + r() * 600, y: 690 + r() * 520, r: 0.9 + r() ** 2 * 2.2, h: r() * 6}));
})();
const Bintang: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g opacity={o}>{bintang.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#FFF3D2" opacity={0.35 + 0.55 * Math.abs(Math.sin(t * 1.3 + b.h))} />)}</g>
);

/** Dunia 1 — kelahiran: cahaya terbit di ufuk padang & bukit. Hanya simbol, tanpa penggambaran sosok. */
const DuniaLahir: React.FC<{t: number}> = ({t}) => {
  const lahir = gerak(t, SAAT.dilahirkan[5] - 0.43, CUE.gerbang2 + 0.38);
  const e = energi(t);
  return (
    <g>
      <rect x={200} y={600} width={680} height={900} fill="url(#w1)" />
      <Bintang t={t} />
      <g opacity={0.25 + 0.75 * lahir}>
        {new Array(17).fill(0).map((_, i) => {
          const a = Math.PI + (i / 16) * Math.PI;
          const L = 640 * (0.35 + 0.65 * lahir);
          const b = 0.021 + (i % 2) * 0.012;
          return <path key={i} d={`M540 1290L${540 + Math.cos(a - b) * L} ${1290 + Math.sin(a - b) * L}L${540 + Math.cos(a + b) * L} ${1290 + Math.sin(a + b) * L}Z`} fill="url(#sinar)" opacity={0.35 + (i % 2) * 0.25} />;
        })}
      </g>
      <circle cx={540} cy={1290} r={330 + e * 20} fill="url(#w1sun)" opacity={0.55 + 0.45 * lahir} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const p = gerak(t, SAAT.dilahirkan[5] - 0.18 + i * 0.09, SAAT.dilahirkan[5] + 0.97 + i * 0.09);
        return <circle key={i} cx={540} cy={1290} r={(96 + i * 54) * p} fill="none" stroke={W.emasTerang} strokeWidth={2.6 - i * 0.28} opacity={(0.85 - i * 0.12) * p} />;
      })}
      <path d="M200 1290C260 1240 300 1262 350 1228C392 1202 430 1262 480 1276C540 1292 590 1276 640 1254C690 1232 730 1196 780 1226C820 1250 850 1240 880 1256V1500H200Z" fill="#15594A" />
      <path d="M200 1352C280 1318 340 1336 420 1346C520 1360 600 1330 690 1340C760 1348 820 1326 880 1338V1500H200Z" fill="#0A3A31" />
      <Palem warna="#04201B" x={312} y={1364} s={1.02} goyang={Math.sin(t * 1.3) * 2} />
      <Palem warna="#04201B" x={366} y={1374} s={0.72} goyang={Math.sin(t * 1.3 + 1) * 2} />
      <Palem warna="#04201B" x={772} y={1362} s={0.9} cermin={-1} goyang={Math.sin(t * 1.2 + 2) * 2} />
      <path d="M200 1404C330 1376 460 1398 560 1392C680 1384 790 1400 880 1384V1500H200Z" fill="#052620" />
    </g>
  );
};

/** Dunia 2 — wahyu: seberkas cahaya turun ke puncak bukit. */
const DuniaWahyu: React.FC<{t: number}> = ({t}) => {
  const turun = gerak(t, SAAT.wahyu[0] + 0.01, SAAT.wahyu[1] + 0.36, 0, 1, kurva.halus);
  const kena = gerak(t, SAAT.wahyu[1] + 0.11, CUE.gerbang3);
  const yb = campur(640, 1150, turun);
  return (
    <g>
      <rect x={200} y={600} width={680} height={900} fill="url(#w2)" />
      <Bintang t={t} />
      <path d={`M520 620L560 620L${campur(560, 640, turun)} ${yb}L${campur(520, 440, turun)} ${yb}Z`} fill="url(#berkas)" style={{filter: 'blur(9px)'}} />
      <path d={`M532 620L548 620L${campur(548, 578, turun)} ${yb}L${campur(532, 502, turun)} ${yb}Z`} fill="url(#berkas)" opacity={0.9} style={{filter: 'blur(4px)'}} />
      <circle cx={540} cy={1050} r={250} fill="url(#w1sun)" opacity={kena * 0.85} />
      <path d="M200 1330C270 1290 300 1300 350 1240C396 1184 420 1190 456 1120C480 1074 500 1046 536 1040C566 1036 580 1066 604 1112C632 1166 668 1180 706 1240C748 1306 800 1290 880 1340V1500H200Z" fill="#11564A" />
      <path d="M536 1040C566 1036 580 1066 604 1112C632 1166 668 1180 706 1240C748 1306 800 1290 880 1340V1500H610C640 1400 560 1300 590 1210C604 1150 556 1100 536 1040Z" fill="#0A3B33" />
      <path d="M456 1120C480 1074 500 1046 536 1040C566 1036 580 1066 604 1112" fill="none" stroke={W.emasTerang} strokeWidth={4} strokeLinecap="round" opacity={kena} />
      <path d="M200 1400C330 1352 430 1392 540 1380C670 1366 780 1396 880 1370V1500H200Z" fill="#052620" />
      {new Array(18).fill(0).map((_, i) => {
        const f = ((t - CUE.gerbang2 + 0.12) * (0.55 + (i % 5) * 0.07) + i * 0.137) % 1;
        const y = campur(650, 1035, f);
        if (y > yb) return null;
        const x = 540 + Math.sin(i * 2.4) * (12 + 78 * f);
        const s = 4 + (i % 3) * 2.2;
        return <path key={i} d={`M${x} ${y - s * 1.3}L${x + s} ${y}L${x} ${y + s * 1.3}L${x - s} ${y}Z`} fill="#FFF1C9" opacity={Math.sin(f * Math.PI) * 0.95} />;
      })}
    </g>
  );
};

/** Posisi lembar catatan ke-i yang naik menuju cahaya. */
const posLembar = (t: number, i: number) => {
  const mulai = CUE.gerbang3 - 1.55 + i * 0.44;
  const f = jepit((t - mulai) / 3.7);
  const rapi = gerak(t, SAAT.amal[7] - 0.06, SAAT.amal[7] + 0.79, 0, 1, kurva.halus);
  const sisi = i % 2 ? 1 : -1;
  const x0 = 540 + sisi * (118 + 46 * Math.sin(i * 1.7));
  const kolom = 540 + sisi * 104 * (1 - f * 0.62);
  return {
    f,
    x: campur(x0 * (1 - f) + (540 + (x0 - 540) * 0.45) * f + riak(t * 0.7 + i * 9, i) * 22, kolom, rapi),
    y: campur(1530, 742, f ** 0.86),
    s: campur(1.2, 0.36, f),
    putar: (riak(t * 0.8 + i * 5, i + 3) * 17 + Math.sin(i) * 8) * (1 - rapi * 0.92),
    balik: campur(0.72 + 0.28 * Math.cos(t * 1.7 + i * 1.9), 1, rapi),
  };
};

/** Dunia 3 — catatan amal terangkat menuju cahaya. */
const DuniaAmal: React.FC<{t: number}> = ({t}) => {
  const hadap = gerak(t, SAAT.amal[7] - 0.11, SAAT.amal[7] + 1.09);
  return (
    <g>
      <rect x={200} y={600} width={680} height={900} fill="url(#w3)" />
      <g opacity={0.55 + 0.45 * hadap}>
        {new Array(15).fill(0).map((_, i) => {
          const a = (i / 14) * Math.PI;
          const b = 0.03 + (i % 2) * 0.02;
          const L = 900;
          return <path key={i} d={`M540 690L${540 + Math.cos(a - b) * L} ${690 + Math.sin(a - b) * L}L${540 + Math.cos(a + b) * L} ${690 + Math.sin(a + b) * L}Z`} fill="url(#sinar3)" opacity={0.28 + (i % 2) * 0.22} />;
        })}
      </g>
      <circle cx={540} cy={712} r={300 + 90 * hadap} fill="url(#w1sun)" opacity={0.9} />
      {new Array(14).fill(0).map((_, i) => {
        const q = posLembar(t, i);
        if (q.f <= 0 || q.f >= 1) return null;
        return <Lembar key={i} x={q.x} y={q.y} s={q.s} putar={q.putar} balik={q.balik} o={jepit((1 - q.f) * 5)} />;
      })}
    </g>
  );
};

const Gradasi: React.FC = () => (
  <defs>
    <linearGradient id="w1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#052421" /><stop offset="0.42" stopColor="#0F534C" /><stop offset="0.68" stopColor="#8DAA7C" /><stop offset="0.78" stopColor="#FBD384" /><stop offset="1" stopColor="#FBD384" />
    </linearGradient>
    <linearGradient id="w2" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#04191D" /><stop offset="0.5" stopColor="#0A3D42" /><stop offset="1" stopColor="#2C7F6E" />
    </linearGradient>
    <linearGradient id="w3" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#FFE9B4" /><stop offset="0.22" stopColor="#9CC5A2" /><stop offset="0.55" stopColor="#1E7462" /><stop offset="1" stopColor="#063229" />
    </linearGradient>
    <radialGradient id="w1sun"><stop offset="0" stopColor="#FFF6DD" stopOpacity={0.98} /><stop offset="0.24" stopColor="#FFE3A0" stopOpacity={0.72} /><stop offset="1" stopColor="#FFD37A" stopOpacity={0} /></radialGradient>
    <radialGradient id="sinar" cx={540} cy={1290} r={620} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFE9B8" stopOpacity={0.8} /><stop offset="1" stopColor="#FFE9B8" stopOpacity={0} /></radialGradient>
    <radialGradient id="sinar3" cx={540} cy={690} r={820} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFF3D0" stopOpacity={0.75} /><stop offset="1" stopColor="#FFF3D0" stopOpacity={0} /></radialGradient>
    <linearGradient id="berkas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6DD" stopOpacity={0.95} /><stop offset="0.6" stopColor="#FFE7B4" stopOpacity={0.55} /><stop offset="1" stopColor="#FFDF9A" stopOpacity={0} /></linearGradient>
  </defs>
);

const Ruang: React.FC<{t: number; k: number; skala: number; o?: number; dalam?: number; children?: React.ReactNode; tanpaDunia?: number}> = ({t, k, skala, o = 1, dalam = 1, children, tanpaDunia = 0}) => {
  const Dunia = [DuniaLahir, DuniaWahyu, DuniaAmal][k];
  return (
    <g transform={`translate(${PUSAT.x} ${PUSAT.y}) scale(${skala}) translate(${-PUSAT.x} ${-PUSAT.y})`} opacity={o}>
      {tanpaDunia < 1 ? (
        <g clipPath="url(#klipGerbang)" opacity={1 - tanpaDunia}>
          <g transform={`translate(540 1100) scale(${dalam}) translate(-540 -1100)`}><Dunia t={t} /></g>
        </g>
      ) : null}
      {children}
      <Dinding />
    </g>
  );
};

const Rujukan: React.FC<{t: number; teks: string; a: number; b: number}> = ({t, teks, a, b}) => {
  const o = jendela(t, a, b, 0.35, 0.25);
  if (o <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 130, width: 820, top: 1486, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 14}px)`}}>
      <div data-qa={`RUJUKAN ${teks}`} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '13px 30px 14px 22px', borderRadius: 40, border: `1.5px solid ${alfa(W.emas, 0.6)}`, background: alfa(W.emeraldMalam, 0.72), fontFamily: FONT.sans, fontWeight: 600, fontSize: 35, letterSpacing: '-0.005em', color: W.krem}}>
        <svg width={26} height={26}><path d={khatam(13, 13, 12.5)} fill={W.emas} /></svg>
        {teks}
      </div>
    </div>
  );
};

/** 3b — tiga keutamaan Senin sebagai tiga gerbang; kamera melangkah menembus satu ke yang berikutnya. */
export const S3Gerbang: React.FC = () => {
  const t = useDetik();
  const maju = (at: number) => gerak(t, at, at + 0.68, 0, 1, kurva.halus);
  const q2 = maju(CUE.gerbang2);
  const q3 = maju(CUE.gerbang3);
  const q4 = gerak(t, CUE.keluarGerbang, CUE.keluarGerbang + 0.75, 0, 1, kurva.halus);
  const lewat = (q: number) => 1 / (1 - q * 0.82);
  const datang = (q: number) => campur(0.34, 1, q);
  const masuk = gerak(t, CUE.gerbang1 + 0.12, CUE.gerbang1 + 0.62, 0, 1, kurva.halus);
  // dorongan maju yang sangat pelan di dalam tiap ruang
  const napas = (dari: number) => 1 + Math.max(0, t - dari) * 0.016;
  const e = energi(t);

  const ruang3 = (s: number, o = 1) => <Ruang t={t} k={2} skala={s * napas(CUE.gerbang3 + 0.7) * lewat(q4)} o={o} dalam={1 + q4 * 0.5} tanpaDunia={jepit(q4 * 1.7)} />;
  const ruang2 = (s: number, o = 1) => (
    <Ruang t={t} k={1} skala={s * napas(CUE.gerbang2 + 0.68) * lewat(q3)} o={o} dalam={1 + q3 * 0.8}>{q3 > 0 ? ruang3(datang(q3) / lewat(q3) / napas(CUE.gerbang2 + 0.68), jepit(q3 * 3)) : null}</Ruang>
  );

  const pos = lintas(t, [
    [CUE.gerbang1 + 0.6, 540, 940], [CUE.gerbang2, 540, 940], [SAAT.wahyu[0] + 0.01, 540, 770], [CUE.gerbang2 + 0.38, 540, 770], [SAAT.wahyu[1] + 0.39, 540, 1046], [CUE.gerbang3, 540, 1046], [CUE.gerbang3 + 0.65, 540, 1180], [CUE.gerbang3 + 1.1, 540, 1180], [CUE.keluarGerbang - 0.4, 540, 742], [CUE.keluarGerbang, 540, 742], [CUE.keluarGerbang + 0.8, 540, 700],
  ]);
  const r = kunci(t, [[CUE.gerbang1 + 0.55, 27], [SAAT.dilahirkan[5] - 0.43, 21], [SAAT.dilahirkan[5] + 0.02, 30], [CUE.gerbang2 - 0.02, 22], [SAAT.wahyu[1] + 0.36, 24], [CUE.gerbang3, 20], [CUE.keluarGerbang - 0.4, 26], [CUE.keluarGerbang + 0.7, 20]]);

  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{position: 'absolute', overflow: 'hidden', opacity: masuk * (1 - jepit((q4 - 0.86) / 0.14))}}>
        <DefGerbang />
        <Gradasi />
        {q3 < 1 ? (
          q2 < 1 ? (
            <Ruang t={t} k={0} skala={campur(1.1, 1, masuk) * napas(CUE.gerbang1 + 0.65) * lewat(q2)} dalam={1 + q2 * 0.8}>
              {q2 > 0 ? ruang2(datang(q2) / lewat(q2) / napas(CUE.gerbang1 + 0.65), jepit(q2 * 3)) : null}
            </Ruang>
          ) : ruang2(1)
        ) : ruang3(1)}
      </svg>
      <AbsoluteFill style={{opacity: masuk * (1 - q4), background: 'linear-gradient(to bottom, rgba(3,26,22,.86) 0px, rgba(3,26,22,.62) 470px, rgba(3,26,22,0) 700px)'}} />

      <Riak x={540} y={940} p={gerak(t, SAAT.dilahirkan[5], SAAT.dilahirkan[5] + 1.27)} maks={360} tebal={5} />
      <Riak x={540} y={1046} p={gerak(t, SAAT.wahyu[1] + 0.35, SAAT.wahyu[1] + 1.41)} maks={330} tebal={6} />
      {t > SAAT.dilahirkan[5] - 0.32 && t < CUE.gerbang2 + 0.13 ? (
        <svg width={1080} height={1920} style={{position: 'absolute', opacity: jendela(t, SAAT.dilahirkan[5] - 0.23, CUE.gerbang2 + 0.13, 0.3, 0.2)}}>
          {[0, 1].map((i) => {
            const L = (i ? 92 : 128) * (0.8 + e * 0.35) * gerak(t, SAAT.dilahirkan[5] - 0.23, SAAT.dilahirkan[5] + 0.27);
            return <path key={i} d={i ? `M${540 - L} 940Q540 936 ${540 + L} 940Q540 944 ${540 - L} 940Z` : `M540 ${940 - L}Q536 940 540 ${940 + L}Q544 940 540 ${940 - L}Z`} fill="#FFF1C9" />;
          })}
        </svg>
      ) : null}
      <Titik x={pos.x} y={pos.y} r={r + denyut(t, SAAT.dilahirkan[5], 0.08, 0.4) * 8} o={t >= CUE.gerbang1 + 0.6 && t < CUE.keluarGerbang + 0.75 ? 1 : 0} />

      <Kinetik kata={UCAP.dilahirkan} baris={[3, 2, 1]} y={296} ukuran={86} skalaKuat={1.06} skalaAksen={1.34} jarakBaris={1.1} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.wahyu} durasiKeluar={0.24} />
      <Rujukan t={t} teks="HR. Muslim" a={SAAT.dilahirkan[3] + 0.06} b={CUE.gerbang2 + 0.13} />
      <Kinetik kata={UCAP.wahyu} baris={[1, 1]} y={326} ukuran={108} skalaAksen={1.3} jarakBaris={1.18} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.amal} durasiKeluar={0.2} />
      <Rujukan t={t} teks="HR. Muslim" a={SAAT.wahyu[1] - 0.09} b={CUE.gerbang3 + 0.12} />
      <Kinetik kata={UCAP.amal.slice(0, 4)} baris={[2, 2]} y={330} ukuran={110} jarakBaris={1.1} warna={W.krem} warnaAksen={W.emas} sebelum={UCAP.amal.slice(4)} durasiKeluar={0.2} />
      <Kinetik kata={UCAP.amal.slice(4)} baris={[3, 1, 2]} y={292} ukuran={80} skalaAksen={1.34} jarakBaris={1.2} rapat={0.94} warna={W.krem} warnaAksen={W.emas} warnaKuat={W.krem} keluar={CUE.keluarGerbang + 0.02} durasiKeluar={0.28} />
      <Rujukan t={t} teks="HR. At-Tirmidzi" a={SAAT.amal[4] - 0.01} b={CUE.keluarGerbang + 0.2} />
    </AbsoluteFill>
  );
};
