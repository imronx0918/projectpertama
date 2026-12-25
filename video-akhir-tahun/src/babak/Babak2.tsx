import React from 'react';
import { staticFile } from 'remotion';
import { CUE, K, LEBAR, TINGGI } from '../timeline';
import { Batu } from '../komponen/Batu';
import { DuniaBeban } from '../komponen/DuniaBeban';
import { Pejalan, PUNGGUNG } from '../komponen/Pejalan';
import { PesawatKertas } from '../komponen/PesawatKertas';
import { E, jepit, jendela, kunci, lerp, pegas, prog } from '../lib/gerak';
import { CINCIN, diCincin, diJalan, JEJAK, JEJAK_ULANG, kamJalan, majuPesawat } from '../lib/pose';
import { F, W } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

/** Pendar lembut di belakang titik cahaya. */
const Pendar: React.FC<{ id: string; x: number; y: number; r: number; o: number }> = ({ id, x, y, r, o }) => (
  <>
    <radialGradient id={id}><stop offset="0.15" stopColor={W.emasTerang} stopOpacity={0.7} /><stop offset="0.45" stopColor={W.emas} stopOpacity={0.24} /><stop offset="1" stopColor={W.emas} stopOpacity={0} /></radialGradient>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} opacity={o} />
  </>
);
/** Efek tulis kiri ke kanan. Dibuka sampai 12% melewati kotaknya karena goresan font tangan menjorok keluar. */
const tulis = (p: number) => `inset(-10% ${(100 - 112 * p).toFixed(2)}% -20% -5%)`;
const RENCANA = ['nabung rutin', 'lulus tahun ini', 'ajak Ibu umrah', "khatam Qur'an"];

/** "rencana yang belum sempat terwujud": catatan yang belum tercentang, lalu terlipat jadi pesawat. */
const KertasRencana: React.FC = () => {
  const t = useT();
  const p = pegas(t - CUE.kertas, 1.9, 0.6);
  const isi = 1 - prog(t, CUE.lipat - 0.08, CUE.lipat + 0.08, E.lin);
  const lipat = prog(t, CUE.lipat, CUE.lipat + 0.5, E.lin);
  const redup = 0.5 + 0.5 * Math.sin((t - 15.2) * 9);
  if (t > CUE.terbang + 0.02) return null;
  const y = 1060 + 3 * Math.sin(t * 1.6) - 20 * lipat;
  const rot = lerp(-9, -3.5, p) * (1 - lipat);
  return (
    <div style={{ opacity: prog(t, CUE.kertas, CUE.kertas + 0.2, E.out), transform: `scale(${lerp(0.55, 1, p)})`, transformOrigin: '515px 1060px' }}>
      <div style={{ position: 'absolute', left: 515 - 215, top: y - 262, width: 430, height: 524, transform: `rotate(${rot}deg)`, opacity: isi > 0.02 ? 1 : 0, borderRadius: 7, background: `url(${staticFile('tekstur/kertas.png')}) center/520px, linear-gradient(168deg, #FBF5E7, #EEE4CD)`, boxShadow: `0 40px 80px rgba(0,0,0,${0.5 * isi}), 0 8px 18px rgba(0,0,0,${0.3 * isi})`, fontFamily: F.tangan, color: '#28463C' }}>
        <div style={{ opacity: isi }}>
          <div data-teks="rencana-judul" style={{ position: 'absolute', left: 42, top: 34, fontSize: 66, lineHeight: '70px', whiteSpace: 'nowrap', color: W.tinta, clipPath: tulis(prog(t, 14.3, 14.75, E.lin)) }}>Rencana 2026</div>
          <svg width={430} height={524} style={{ position: 'absolute', inset: 0 }}><path d="M44 116 C 130 108 220 122 356 112" stroke={W.emasBenangTerang} strokeWidth={4} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(t, 14.55, 14.9)} /></svg>
          {RENCANA.map((r, i) => {
            const a = 14.62 + i * 0.17;
            const kosong = prog(t, 15.15, 15.3) * (1 - prog(t, 15.75, 15.85));
            return (
              <div key={r} style={{ position: 'absolute', left: 44, top: 148 + i * 84, display: 'flex', alignItems: 'center', gap: 20, height: 66 }}>
                <div style={{ width: 38, height: 38, borderRadius: 9, border: `4px solid ${W.tintaLembut}`, opacity: prog(t, a, a + 0.12), boxShadow: `0 0 0 ${7 * kosong * redup}px rgba(185,138,56,.35)` }} />
                <div data-teks={`rencana-${i}`} style={{ fontSize: 53, lineHeight: '66px', whiteSpace: 'nowrap', clipPath: tulis(prog(t, a + 0.05, a + 0.38, E.lin)) }}>{r}</div>
              </div>
            );
          })}
        </div>
      </div>
      {t >= CUE.lipat - 0.09 && <PesawatKertas x={515} y={y} lipat={lipat} putar={rot} sudut={0} opacity={1 - isi} s={lerp(1, 0.94, lipat)} />}
    </div>
  );
};

/** Jejak usaha: gagal, turun, lalu mencoba lagi dan lagi. Setiap titik = satu percobaan. */
const Penerbangan: React.FC = () => {
  const t = useT();
  if (t < CUE.terbang - 0.03 || t > CUE.retak + 0.4) return null;
  const s = majuPesawat(t);
  const m = prog(t, CUE.cincin, CUE.cincin + 0.75, E.inOut);
  const [jx, jy] = JEJAK.di(s);
  const js = JEJAK.sudut(s);
  // di cincin: pesawat (usaha) & titik emas (waktu) sama-sama bergerak, tapi belum bertemu
  const aP = kunci(t, [[20.2, 0.5], [22.7, -1.06], [23.1, -1.14]], E.lembut);
  const aW = kunci(t, [[20.2, 3.95], [22.7, 4.2 + 0.03], [23.1, 4.29]], E.lembut);
  const [cx, cy] = diCincin(aP);
  const [wx, wy] = diCincin(aW);
  const habis = prog(t, CUE.retak - 0.08, CUE.retak + 0.26, E.in);
  const x = lerp(jx, cx, m), y = lerp(jy, cy, m);
  const terang = prog(t, K.k07.kata[5].mulai, K.k07.kata[5].mulai + 0.4) * (1 - prog(t, 19.9, 20.2));
  const muncul = prog(t, CUE.cincin + 0.35, CUE.cincin + 0.95, E.out) * (1 - habis);
  const belum = jendela(t, K.k08.kata[5].mulai, K.k08.kata[5].mulai + 0.3, CUE.retak - 0.1, CUE.retak + 0.1);
  const celah = Array.from({ length: 9 }, (_, i) => diCincin(lerp(aW + 0.12, aP + Math.PI * 2 - 0.12, i / 8), CINCIN.r * 0.6));
  return (
    <>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {Array.from({ length: 24 }, (_, i) => {
          const u = JEJAK_ULANG + 0.03 + (i / 24) * (0.95 - JEJAK_ULANG);
          const [qx, qy] = JEJAK.di(u);
          const lewat = jepit((s - u) * 40);
          return <circle key={i} cx={qx} cy={qy} r={(6 + 5 * terang * (0.5 + 0.5 * Math.sin(t * 9 - i * 0.6))) * lewat} fill={W.emasTerang} opacity={(0.55 + 0.45 * terang) * lewat * (1 - m)} />;
        })}
        <g opacity={muncul}>
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            const r1 = CINCIN.r + 30, r2 = CINCIN.r + (i % 3 ? 48 : 64);
            const p = prog(t, CUE.cincin + 0.3 + i * 0.035, CUE.cincin + 0.7 + i * 0.035, E.out);
            const [ax, ay] = diCincin(a, r1), [bx, by] = diCincin(a, lerp(r1, r2, p));
            return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={W.krem} strokeOpacity={i % 3 ? 0.4 : 0.8} strokeWidth={i % 3 ? 4 : 6} strokeLinecap="round" />;
          })}
          {[0.78, 0.52].map((k) => <circle key={k} cx={CINCIN.x} cy={CINCIN.y} r={CINCIN.r * k} fill="none" stroke={W.krem} strokeOpacity={0.09} strokeWidth={2} />)}
          <line x1={CINCIN.x} y1={CINCIN.y} x2={lerp(CINCIN.x, cx, 0.78)} y2={lerp(CINCIN.y, cy, 0.78)} stroke={W.krem} strokeOpacity={0.75} strokeWidth={7} strokeLinecap="round" />
          <line x1={CINCIN.x} y1={CINCIN.y} x2={lerp(CINCIN.x, wx, 0.6)} y2={lerp(CINCIN.y, wy, 0.6)} stroke={W.emas} strokeOpacity={0.95} strokeWidth={9} strokeLinecap="round" />
          <circle cx={CINCIN.x} cy={CINCIN.y} r={14} fill={W.emas} />
          {celah.map(([qx, qy], i) => <circle key={i} cx={qx} cy={qy} r={6.5} fill={W.emasTerang} opacity={belum * (0.35 + 0.65 * Math.max(0, Math.sin(t * 7 - Math.abs(i - 4) * 0.9)))} />)}
          <Pendar id="mentari" x={wx} y={wy} r={92 + 9 * Math.sin(t * 4)} o={0.75} />
          <circle cx={wx} cy={wy} r={25} fill={W.emasTerang} />
        </g>
      </svg>
      <PesawatKertas x={x} y={y} s={lerp(lerp(0.94, 0.72, prog(t, CUE.terbang, CUE.terbang + 0.5)), 0.68, m) * (1 - 0.5 * habis)} sudut={m < 1 ? lerp(js, aP - Math.PI / 2 - (js < -2 ? Math.PI * 2 : 0), m) : aP - Math.PI / 2} opacity={1 - habis} />
    </>
  );
};

/** "Maafkan diri sendiri": retaknya tidak disembunyikan, tapi diisi emas (kintsugi). */
const Kintsugi: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  if (t < CUE.retak - 0.1 || t > 27.4) return null;
  const p = pegas(t - CUE.retak + 0.05, 1.6, 0.7);
  const r = lerp(-6, 86, prog(t, CUE.emas - 0.04, CUE.emas + 1.0, E.lembut));
  const topeng = `radial-gradient(circle at 48% 51%, #000 ${r.toFixed(1)}%, transparent ${(r + 13).toFixed(1)}%)`;
  // match cut: batu besar mengecil jadi beban di punggung "kamu"
  const m = prog(t, CUE.jalan - 0.04, CUE.jalan + 0.5, E.inOut);
  const k = kamJalan(t);
  const [fx, fy] = diJalan(0.965, t);
  const sk = 0.74 * k.s;
  const keluar = prog(t, 26.86, 27.16, E.in);
  const hangat = prog(t, CUE.emas, CUE.emas + 0.8, E.out) * (1 - m);
  return (
    <>
      <div style={{ position: 'absolute', left: 515 - 640, top: 1085 - 640, width: 1280, height: 1280, opacity: hangat * (0.9 + 0.3 * suara), background: 'radial-gradient(circle, rgba(255,216,135,.42) 0%, rgba(240,196,112,.16) 34%, rgba(240,196,112,0) 64%)' }} />
      <Batu i="retak" x={lerp(515, fx + PUNGGUNG[0] * sk, m)} y={lerp(1085, fy + PUNGGUNG[1] * sk, m)} d={lerp(lerp(500, 540, p), 66 * sk, m)} rot={lerp(-0.05, 0.1, m) + 0.012 * Math.sin(t * 1.4)} nyala={r > -5 ? 1.05 + 0.25 * hangat : 0} topeng={r < 85 ? topeng : undefined} opacity={prog(t, CUE.retak - 0.06, CUE.retak + 0.28, E.out) * (1 - keluar)} />
    </>
  );
};

const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const SISI: [number, number][] = [[-74, -34], [-6, -46], [78, 18], [72, -28], [0, 50], [-72, 28], [-70, -30], [0, -46], [74, 14], [58, -40], [-10, 46], [-76, 0]];
/** "bertahan sejauh ini": kamera mundur, terlihat 12 bulan yang sudah dilewati. */
const DuaBelasBulan: React.FC = () => {
  const t = useT();
  if (t < CUE.jalan || t > 27.4) return null;
  const k = kamJalan(t);
  const masuk = prog(t, CUE.jalan + 0.12, CUE.jalan + 0.5, E.out);
  const keluar = prog(t, 26.86, 27.14, E.in);
  const denyut = lerp(-0.1, 1.1, prog(t, K.k09.kata[7].mulai - 0.12, K.k09.selesai, E.lin));
  const [fx, fy] = diJalan(0.965, t);
  return (
    <div style={{ opacity: masuk * (1 - keluar) }}>
      <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        {BULAN.map((b, i) => {
          const s = lerp(0.03, 0.9, i / 11);
          const [x, y] = diJalan(s, t);
          const kena = Math.exp(-(((denyut - s) / 0.07) ** 2));
          return (
            <g key={b}>
              <Pendar id={`bln${b}`} x={x} y={y} r={(36 + 34 * kena) * Math.sqrt(k.s)} o={0.42 + 0.5 * kena} />
              <circle cx={x} cy={y} r={(11 + 5 * kena) * Math.sqrt(k.s)} fill={W.emasTerang} />
            </g>
          );
        })}
      </svg>
      {BULAN.map((b, i) => {
        const s = lerp(0.03, 0.9, i / 11);
        const [x, y] = diJalan(s, t);
        const kena = Math.exp(-(((denyut - s) / 0.09) ** 2));
        const u = lerp(44, 34, i / 11);
        return (
          <div key={b} data-teks={`bulan-${b}`} style={{ position: 'absolute', left: x + SISI[i][0] * k.s - 60, top: y + SISI[i][1] * k.s - 26, width: 120, height: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.sans, fontWeight: 700, fontSize: u, color: kena > 0.4 ? W.emasTerang : W.krem, opacity: lerp(0.8, 1, kena) * jepit((1.5 - k.s) / 0.3) * jepit((1590 - y - (SISI[i][1] + 26) * k.s) / 60), transform: `scale(${k.s * (1 + 0.12 * kena)})` }}>{b}</div>
        );
      })}
      <Pejalan x={fx} y={fy} s={0.74 * k.s} t={t} langkah={2.2 + 1.8 * prog(t, 24.6, 26.1, E.out)} gerak={1 - prog(t, 25.7, 26.2)} beban={1} miring={-0.1} />
    </div>
  );
};

export const Babak2: React.FC = () => {
  const t = useT();
  return (
    <>
      {t < 17 && <KertasRencana />}
      <Penerbangan />
      {t < CUE.jalan + 0.5 && <Kintsugi />}
      <DuaBelasBulan />
      {t >= CUE.jalan + 0.5 && <Kintsugi />}
    </>
  );
};
/** Rumah cerita, kunjungan ke-2: beban pertama lepas. */
export const Lepas1: React.FC = () => <DuniaBeban masuk={[26.92, 27.24]} keluar={[28.62, 28.98]} />;
