import { AbsoluteFill, random } from "remotion";
import { Karaoke, Kinetik } from "../komponen/Teks";
import { buatJarak, campur, denyut, E, jendela, klem, pegas, ramp, useT } from "../lib/gerak";
import { useSuara } from "../lib/suara";
import { F, SERIF, W } from "../tema";
import { BEAT, NASKAH } from "../timeline";

const { p01, p02, p03, p04 } = NASKAH;

export const Babak1Hook: React.FC = () => (
  <AbsoluteFill>
    <Sepuluh />
    <CincinTahun />
    <JanganNulis />
  </AbsoluteFill>
);

/* ───────────── 10 resolusi yang luruh, tertahan, lalu tinggal 1 ───────────── */

// teks, x, y awal, laju (px/detik), fase goyang, skala: disusun agar kertas tidak pernah saling
// menimpa, dan saat tertahan semuanya berhenti di ruang kosong di bawah teks.
const RESOLUSI = (
  [
    ["Olahraga tiap hari", 561, 695, 284, 3.66, 0.98],
    ["Baca 12 buku", 45, 777, 237, 4.22, 0.94],
    ["Nabung rutin", 81, 1288, 302, 0.15, 0.87],
    ["Bangun lebih pagi", 132, 1026, 218, 5.23, 0.9],
    ["Belajar bahasa baru", 23, 1528, 301, 1.46, 0.92],
    ["Lebih fokus kerja", 541, 1692, 218, 6.05, 1],
    ["Lari 5 kilo", 520, 504, 285, 5, 0.86],
    ["Punya usaha sendiri", 529, 1090, 283, 3.28, 0.92],
    ["Masak sendiri", 56, 546, 270, 5.08, 1.01],
    ["Lebih banyak relasi", 82, 1785, 215, 3.77, 1.1],
  ] as const
).map(([teks, x, y, v, fase, skala], i) => ({ teks, no: i + 1, x, y, v, fase, skala }));

/** Waktu jatuh kertas: normal, lalu nyaris berhenti di jeda setelah "2027". */
const waktuKertas = buatJarak((t) => campur(1, 0.05, ramp(t, BEAT.beku, BEAT.beku + 0.55, E.sinus)), 8);

const Kertas: React.FC = () => {
  const t = useT();
  const w = waktuKertas(t);
  const kabut =
    "radial-gradient(560px 150px at 420px 362px, rgba(0,0,0,.1) 62%, #000 100%), radial-gradient(470px 220px at 340px 1262px, rgba(0,0,0,.1) 60%, #000 100%), linear-gradient(#000 130px, rgba(0,0,0,.06) 180px, rgba(0,0,0,.06) 246px, #000 296px)";
  return (
    <AbsoluteFill style={{ maskImage: kabut, maskComposite: "intersect" }}>
      {RESOLUSI.map((r, i) => {
        const lepas = Math.max(0, t - BEAT.nolPergi - 0.02 - i * 0.022);
        const y = r.y + r.v * w + 2900 * lepas * lepas;
        if (y > 2000 || y < -200) return null;
        const goyang = w * 1.5 + r.fase;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: r.x + Math.sin(goyang) * 46,
              top: y,
              width: 460,
              height: 88,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 24px",
              boxSizing: "border-box",
              borderRadius: 10,
              border: "1.5px solid rgba(245,237,223,.17)",
              background: "linear-gradient(100deg, rgba(120,178,158,.2), rgba(245,237,223,.05))",
              color: W.krem,
              fontFamily: F.sans,
              fontSize: 33,
              fontWeight: 600,
              letterSpacing: "-0.02em",
              whiteSpace: "nowrap",
              opacity: 0.62,
              transform: `perspective(900px) rotateX(${Math.sin(goyang * 1.3) * 32}deg) rotateY(${Math.cos(goyang) * 24}deg) rotateZ(${Math.sin(goyang + 1) * 9 + lepas * 60 * (i % 2 ? 1 : -1)}deg) scale(${r.skala})`,
            }}
          >
            <span style={{ width: 30, height: 30, borderRadius: 7, border: "2.5px solid rgba(245,237,223,.55)" }} />
            <span style={{ color: W.emas, fontVariantNumeric: "tabular-nums" }}>{r.no}.</span>
            {r.teks}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const ANGKA = 800; // ukuran huruf "10"
const DASAR = 1092; // garis dasar angka

const Sepuluh: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  if (t > BEAT.cincinMasuk + 0.35) return null;

  const kamera = campur(0.94, 1, ramp(t, 0, 0.7, E.keluarTajam));
  const pukul = denyut(t, p01[1][0][1] - 0.03, 7);

  // Angka 0 menggelinding di lantai: elips, jadi tinggi pusatnya ikut berubah saat berputar.
  const g = Math.max(0, t - (BEAT.nolPergi - 0.05));
  const ancang = ramp(t, BEAT.nolPergi - 0.3, BEAT.nolPergi - 0.05, E.sinus) * 0.1;
  const jauh = 640 * g + 1500 * g * g;
  const sudut = jauh / 268 - ancang * (1 - klem(g * 8));
  const tinggiPusat = Math.sqrt((240 * Math.sin(sudut)) ** 2 + (302 * Math.cos(sudut)) ** 2);

  // Angka 1: jadi emas, lalu menyusut menjadi garis detak di puncak cincin.
  const emas = ramp(t, BEAT.nolPergi - 0.05, BEAT.nolPergi + 0.3, E.keluar);
  const susut = ramp(t, BEAT.satuJadiDetak, BEAT.cincinMasuk + 0.08, E.dua);
  const pantul = 1 + 0.05 * denyut(t, BEAT.nolPergi, 5) * Math.cos((t - BEAT.nolPergi) * 16);

  const gayaAngka = {
    position: "absolute" as const,
    top: DASAR - 0.908 * ANGKA,
    fontFamily: F.sans,
    fontWeight: 800,
    fontSize: ANGKA,
    lineHeight: 1,
  };
  const keluar1 = BEAT.satuJadiDetak + 0.1;

  return (
    <AbsoluteFill style={{ transform: `scale(${kamera})`, transformOrigin: "515px 800px" }}>
      <Kertas />

      {/* tanda tanya tersisa di tempat angka 0 tadi */}
      <div
        style={{
          position: "absolute",
          left: 400,
          top: DASAR - 700,
          ...SERIF,
          fontWeight: 300,
          fontSize: 760,
          lineHeight: 1,
          color: W.emasTerang,
          opacity: 0.9 * jendela(t, BEAT.nolPergi + 0.3, BEAT.satuJadiDetak + 0.15, 0.35, 0.25),
          transform: `translateY(${(1 - pegas(t, BEAT.nolPergi + 0.3, 1.9, 0.6)) * 90}px) rotate(${(1 - pegas(t, BEAT.nolPergi + 0.3, 1.7, 0.5)) * 14}deg)`,
          transformOrigin: "40% 90%",
        }}
      >
        ?
      </div>

      <div
        data-qa="fokus"
        style={{
          ...gayaAngka,
          left: 60,
          color: W.krem,
          opacity: 1 - ramp(t, BEAT.cincinMasuk, BEAT.cincinMasuk + 0.12),
          transform: `translate(${susut * (515 - 60 - 0.175 * ANGKA)}px, ${susut * (424 - (DASAR - 298))}px) scale(${campur(1 + 0.045 * pukul, 0.1, susut) * pantul})`,
          transformOrigin: `${0.175 * ANGKA}px ${(0.908 - 0.3725) * ANGKA}px`,
        }}
      >
        <span style={{ opacity: 1 - emas }}>1</span>
        <span
          style={{
            position: "absolute",
            left: 0,
            opacity: emas,
            color: W.emas,
            backgroundImage: `linear-gradient(170deg, ${W.emasTerang} 18%, ${W.emas} 55%, #A67C35 92%)`,
            backgroundClip: "text",
            WebkitTextFillColor: "transparent",
            filter: `drop-shadow(0 0 ${28 + 30 * suara}px rgba(232,190,110,.38))`,
          }}
        >
          1
        </span>
      </div>

      {jauh < 1300 && (
        <div
          data-qa="hias"
          style={{
            ...gayaAngka,
            left: 60 + 0.413 * ANGKA + jauh,
            color: W.krem,
            transform: `translateY(${302 - tinggiPusat}px) rotate(${sudut}rad) scale(${1 + 0.045 * pukul})`,
            transformOrigin: `${0.35 * ANGKA}px ${(0.908 - 0.3725) * ANGKA}px`,
          }}
        >
          0
        </div>
      )}

      {/* "Percuma bikin [10] resolusi buat 2027" */}
      <Karaoke frasa={[[["Percuma", 0, 0.61], p01[0][1]]]} masuk={-1} y={300} ukuran={118} tebal={800} redup={0.5} keluar={BEAT.beku + 0.42} />
      <Karaoke
        frasa={[[p01[1][1]], [p01[2][0], [...p01[2][1].slice(0, 3), 1] as never]]}
        masuk={-1}
        y={1140}
        ukuran={118}
        tebal={800}
        redup={0.42}
        tinggiBaris={1.12}
        skalaAksen={1.1}
        keluar={BEAT.beku + 0.5}
      />

      {/* "kalau kamu belum berani jawab [1] pertanyaan ini." */}
      <Kinetik frasa={p02.slice(0, 2)} masuk={3.6} y={252} ukuran={87} tinggiBaris={1.14} tebal={800} keluar={keluar1} />
      <Kinetik frasa={[[p02[2][1]], p02[3]]} masuk={5} y={1140} ukuran={118} tinggiBaris={1.12} tebal={800} keluar={keluar1} />
    </AbsoluteFill>
  );
};

/* ───────────── Cincin 365 hari: tinggal dua garis ───────────── */

const PUSAT = { x: 515, y: 782 };
const R = 366;
const AWAL_BULAN = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];

const CincinTahun: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  const mulai = BEAT.cincinMasuk;
  const selesai = BEAT.jangan - 0.08;
  if (t < mulai || t > selesai) return null;

  const sapu = ramp(t, mulai, mulai + 0.62, E.dua) * 365;
  const terbang = ramp(t, BEAT.jangan - 0.46, selesai, E.masuk);
  const h2 = pegas(t, BEAT.duaHari - 0.08, 2.1, 0.62);
  const gulung = ramp(t, BEAT.gantiTahun - 0.05, BEAT.gantiTahun + 0.5, E.dua);
  const denyut2 = Math.max(denyut(t, BEAT.duaHari, 5), denyut(t, 7.85, 5), denyut(t, 8.03, 5), denyut(t, BEAT.gantiTahun, 4));

  return (
    <>
      <Karaoke frasa={p03} y={1262} ukuran={98} tebal={800} tinggiBaris={1.14} skalaAksen={1.14} keluar={BEAT.jangan - 0.3} />
      {/* mask: cincin yang membesar tidak melintas di atas kepala */}
      <AbsoluteFill style={{ maskImage: "linear-gradient(transparent 246px, #000 300px)" }}>
        <AbsoluteFill
          style={{
            transform: `scale(${(1 + (t - mulai) * 0.012) * (1 + terbang * 1.9)})`,
            transformOrigin: `${PUSAT.x}px ${PUSAT.y}px`,
            opacity: 1 - ramp(t, BEAT.jangan - 0.32, selesai),
          }}
        >
          <svg width={1080} height={1920} style={{ position: "absolute" }}>
            <g data-qa="fokus" transform={`translate(${PUSAT.x} ${PUSAT.y})`}>
              {Array.from({ length: 365 }, (_, i) => {
                if (i > sapu) return null;
                const sisa = i >= 363;
                const bulan = AWAL_BULAN.includes(i);
                const muda = klem((sapu - i) / 26);
                const p = sisa ? 74 + 16 * denyut2 : bulan ? 40 : 22 + 7 * suara * Math.abs(Math.sin(i * 0.41 + t * 5));
                return (
                  <line
                    key={i}
                    y1={-R - (sisa ? 26 : 0)}
                    y2={-R + p - (sisa ? 26 : 0)}
                    transform={`rotate(${(i / 365) * 360})`}
                    stroke={sisa ? W.emasTerang : W.krem}
                    strokeWidth={sisa ? 5 : bulan ? 3 : 2.3}
                    strokeLinecap="round"
                    opacity={sisa ? 1 : campur(1, bulan ? 0.62 : 0.32, muda)}
                    style={sisa ? { filter: `drop-shadow(0 0 ${8 + 14 * denyut2}px ${W.emas})` } : undefined}
                  />
                );
              })}
            </g>
          </svg>
          <div
            data-qa="teks"
            style={{
              position: "absolute",
              left: PUSAT.x,
              top: PUSAT.y - 178,
              transform: `translateX(-50%) scale(${campur(0.5, 1, h2)})`,
              opacity: klem(h2 * 1.6),
              fontFamily: F.sans,
              fontWeight: 800,
              fontSize: 246,
              lineHeight: 1,
              letterSpacing: "-0.06em",
              whiteSpace: "nowrap",
              color: W.krem,
            }}
          >
            H-<span style={{ color: W.emasTerang }}>2</span>
          </div>
          <div
            data-qa="teks"
            style={{
              position: "absolute",
              left: PUSAT.x,
              top: PUSAT.y + 82,
              transform: "translateX(-50%)",
              display: "flex",
              fontFamily: F.sans,
              fontWeight: 700,
              fontSize: 84,
              lineHeight: "96px",
              letterSpacing: "-0.03em",
              color: W.krem,
              opacity: ramp(t, 8.32, 8.55),
            }}
          >
            202
            <span style={{ height: 96, overflow: "hidden", display: "inline-block" }}>
              <span style={{ display: "block", transform: `translateY(${-96 * gulung}px)` }}>
                <span style={{ display: "block", opacity: 0.55 }}>6</span>
                <span style={{ display: "block", color: W.emasTerang }}>7</span>
              </span>
            </span>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </>
  );
};

/* ───────────── "Jangan langsung sibuk nulis target baru" ───────────── */

const BARIS_Y = [905, 1020, 1135, 1250];

/** Coretan tangan bergaya sambung: tiap "kata" satu path supaya bisa digambar berurutan. */
const CORETAN = BARIS_Y.flatMap((y, b) => {
  const kata: { d: string; b: number }[] = [];
  let x = 150;
  let k = 0;
  const batas = [900, 780, 930, 700][b];
  while (x < batas) {
    // kata terakhir dipendekkan supaya tidak melewati ujung garis
    const n = Math.min(3 + Math.floor(random(`cn${b}-${k}`) * 4), Math.floor((926 - x) / 27));
    if (n < 2) break;
    let d = "";
    const langkah = n * 12;
    for (let i = 0; i <= langkah; i++) {
      const s = (i / 12) * Math.PI * 2;
      const h = random(`ch${b}-${k}-${Math.floor(i / 12)}`);
      const naik = Math.sin(s) > 0;
      const besar = h < 0.24 && naik ? 38 : h > 0.86 && !naik ? 30 : 11 + 6 * h;
      const px = x + (i / 12) * 27 - Math.cos(s) * 9 + 9;
      const py = y - besar * Math.sin(s) - 8;
      d += `${i ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
    }
    kata.push({ d, b });
    x += n * 27 + 38;
    k++;
  }
  return kata;
});

const JanganNulis: React.FC = () => {
  const t = useT();
  if (t < BEAT.jangan - 0.08 || t > 12.6) return null;
  const hantam = ramp(t, BEAT.jangan - 0.08, BEAT.jangan + 0.06, E.masuk);
  const getar = denyut(t, BEAT.jangan + 0.04, 11) * 13;
  const keluar = 12.22;

  const tulis = klem((t - BEAT.sibukNulis + 0.1) / (BEAT.coret - BEAT.sibukNulis + 0.05)) * CORETAN.length;
  const coret = ramp(t, BEAT.coret - 0.03, BEAT.coret + 0.2, E.keluarTajam);
  const luruh = Math.max(0, t - (BEAT.coret + 0.34));
  const jadiCermin = ramp(t, BEAT.coret + 0.36, 12.3, E.dua);

  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 90) * getar}px, ${Math.cos(t * 77) * getar}px)` }}>
      <div
        data-qa="teks"
        style={{
          position: "absolute",
          left: 85,
          top: 282,
          fontFamily: F.sans,
          fontWeight: 800,
          fontSize: 236,
          lineHeight: 1,
          letterSpacing: "-0.055em",
          color: W.krem,
          opacity: hantam * (1 - ramp(t, keluar - 0.25, keluar)),
          transform: `scale(${campur(1.18, 1, hantam)})`,
          transformOrigin: "8% 60%",
          filter: hantam < 1 ? `blur(${(1 - hantam) * 14}px)` : undefined,
        }}
      >
        Jangan
      </div>
      <Kinetik frasa={p04.slice(1)} masuk={9.9} y={558} ukuran={96} tebal={700} tinggiBaris={1.16} keluar={keluar} />

      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <g opacity={1 - ramp(t, BEAT.coret + 0.4, BEAT.coret + 0.8)}>
          {BARIS_Y.map((y, i) => (
            <g key={y} opacity={0.5 * ramp(t, BEAT.jangan + 0.1 + i * 0.05, BEAT.jangan + 0.4 + i * 0.05)}>
              <line x1={80} x2={950} y1={y + 26} y2={y + 26} stroke={W.krem} strokeWidth={1.5} opacity={0.4} />
              <circle cx={98} cy={y - 8} r={9} fill="none" stroke={W.emas} strokeWidth={3} />
            </g>
          ))}
          {CORETAN.map((c, i) => {
            const p = klem(tulis - i);
            if (p <= 0) return null;
            const jatuh = 1300 * luruh * luruh * (0.6 + random(`cj${i}`));
            return (
              <path
                key={i}
                d={c.d}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - p}
                fill="none"
                stroke={W.krem}
                strokeWidth={4.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={campur(0.95, 0.4, coret)}
                transform={`translate(0 ${jatuh}) rotate(${luruh * 40 * (random(`cr${i}`) - 0.5)} 515 ${BARIS_Y[c.b]})`}
              />
            );
          })}
        </g>
        {/* garis coret emas; setelahnya melurus menjadi garis cermin "Coba jujur" */}
        {coret > 0 && (
          <line
            x1={80}
            x2={80 + 870 * coret}
            y1={campur(1180, 948, jadiCermin)}
            y2={campur(1180 - 150 * coret, 948, jadiCermin)}
            stroke={W.emasTerang}
            strokeWidth={campur(15, 2.5, jadiCermin)}
            strokeLinecap="round"
            opacity={campur(1, 0.75, jadiCermin)}
          />
        )}
      </svg>
    </AbsoluteFill>
  );
};
