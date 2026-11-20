/*
 * Mesin fiqih haid — madzhab Syafi'i.
 *
 * Masukan: catatan darah (potongan waktu dengan sifat darah), catatan persalinan, adat awal (opsional).
 * Keluaran: episode darah beserta hukumnya (haid / istihadhah / nifas), daftar haid, siklus,
 * kesimpulan adat, kemajuan masa pengamatan, status saat ini, prediksi, dan salat yang perlu diqadha.
 *
 * Dipakai di browser (window.UdzurEngine) dan Node (require) — tanpa dependensi.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.UdzurEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MENIT = 60000;
  const JAM = 60 * MENIT;
  const HARI = 24 * JAM;

  const ATURAN = {
    minHaid: 24 * JAM, // sehari semalam
    maxHaid: 15 * HARI, // lima belas hari lima belas malam
    minSuci: 15 * HARI, // suci terpendek di antara dua haid
    maxNifas: 60 * HARI,
    batasAwalNifas: 15 * HARI, // darah nifas harus mulai sebelum 15 hari setelah melahirkan
    mubtadaahHaid: 24 * JAM,
    mubtadaahSuci: 29 * HARI,
    toleransiHaid: 12 * JAM, // selisih yang masih dianggap "sama" untuk lama haid
    toleransiSuci: 24 * JAM,
    curigaTerlewat: 90 * HARI, // siklus sepanjang ini kemungkinan ada catatan yang terlewat
    siklusBawaan: 30 * HARI, // ghalib: haid 6–7 hari + suci 23–24 hari
  };

  /** Urutan kekuatan warna, dari paling lemah ke paling kuat. */
  const WARNA = ['keruh', 'kuning', 'asyqar', 'merah', 'hitam'];
  const LABEL_WARNA = {
    hitam: 'Hitam',
    merah: 'Merah',
    asyqar: 'Merah kekuningan',
    kuning: 'Kuning',
    keruh: 'Keruh',
  };

  const SUMBER_NYATA = new Set(['darah', 'tamyiz', 'ingatan']);

  // ---------- util ----------
  const fwBawaan = (t) =>
    new Date(t).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  let fw = fwBawaan;
  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0);
  const dur = (p) => p.selesai - p.mulai;
  const darahDalam = (chain, a, b) =>
    sum(chain, (s) => Math.max(0, Math.min(s.selesai, b) - Math.max(s.mulai, a)));

  function fmtDurasi(ms) {
    if (ms == null || !isFinite(ms)) return '–';
    const neg = ms < 0;
    let m = Math.round(Math.abs(ms) / MENIT);
    const h = Math.floor(m / 1440);
    m -= h * 1440;
    const j = Math.floor(m / 60);
    m -= j * 60;
    const parts = [];
    if (h) parts.push(h + ' hari');
    if (j) parts.push(j + ' jam');
    if (!h && m) parts.push(m + ' menit');
    if (!parts.length) parts.push('0 menit');
    return (neg ? '-' : '') + parts.slice(0, 2).join(' ');
  }

  function jenisDarah(s) {
    return { warna: s.warna, kental: !!s.kental, bau: !!s.bau };
  }
  function samaJenis(a, b) {
    return a.warna === b.warna && !!a.kental === !!b.kental && !!a.bau === !!b.bau;
  }
  /**
   * Bandingkan kekuatan dua darah: yang lebih banyak sifat kuatnya lebih kuat
   * (warna lebih gelap, kental, berbau). >0 berarti a lebih kuat, 0 berarti seimbang.
   * Jika seimbang, yang lebih dahulu keluar dianggap kuat (ditangani pemanggil).
   */
  function bandingDarah(a, b) {
    const ra = WARNA.indexOf(a.warna);
    const rb = WARNA.indexOf(b.warna);
    let skor = 0;
    if (ra > rb) skor++;
    if (rb > ra) skor--;
    if (a.kental && !b.kental) skor++;
    if (b.kental && !a.kental) skor--;
    if (a.bau && !b.bau) skor++;
    if (b.bau && !a.bau) skor--;
    return skor;
  }
  function labelDarah(s) {
    const extra = [];
    if (s.kental) extra.push('kental');
    if (s.bau) extra.push('berbau');
    return (LABEL_WARNA[s.warna] || s.warna) + (extra.length ? ' (' + extra.join(', ') + ')' : '');
  }

  // ---------- normalisasi ----------
  function normalisasi(darah, now) {
    const out = [];
    for (const d of darah || []) {
      const mulai = Number(d.mulai);
      if (!isFinite(mulai) || mulai > now) continue;
      const berjalan = d.selesai == null || d.selesai === '';
      let selesai = berjalan ? now : Math.min(Number(d.selesai), now);
      if (!isFinite(selesai)) continue;
      if (selesai < mulai) continue;
      if (selesai === mulai && !berjalan) continue;
      out.push({
        id: d.id,
        mulai,
        selesai,
        berjalan,
        warna: WARNA.includes(d.warna) ? d.warna : 'merah',
        kental: !!d.kental,
        bau: !!d.bau,
      });
    }
    out.sort((a, b) => a.mulai - b.mulai || a.selesai - b.selesai);
    const res = [];
    for (const s of out) {
      const prev = res[res.length - 1];
      if (prev && s.mulai < prev.selesai) {
        if (s.selesai <= prev.selesai) {
          prev.berjalan = prev.berjalan || s.berjalan;
          continue;
        }
        s.mulai = prev.selesai;
      }
      res.push(s);
    }
    return res;
  }

  function potongDi(segs, titik) {
    let res = segs;
    for (const t of titik) {
      const next = [];
      for (const s of res) {
        if (s.mulai < t && t < s.selesai) {
          next.push({ ...s, selesai: t, berjalan: false });
          next.push({ ...s, mulai: t });
        } else next.push(s);
      }
      res = next;
    }
    return res;
  }

  // ---------- pola adat berputar (mukhtalifah muntazhimah) ----------
  function deteksiPola(durasi) {
    const v = durasi.map((d) => Math.round(d / HARI));
    for (const p of [2, 3]) {
      if (v.length < 2 * p) continue;
      const t = v.slice(-2 * p);
      let cocok = true;
      for (let k = 0; k < p; k++) if (t[k] !== t[k + p]) cocok = false;
      if (!cocok) continue;
      const urutan = t.slice(p);
      if (urutan.every((x) => x === urutan[0])) continue; // itu adat yang sama, bukan berputar
      return { panjang: p, urutanHari: urutan, indeksBerikut: durasi.length - p };
    }
    return null;
  }

  // ---------- konteks adat yang terbentuk sepanjang riwayat ----------
  function buatKonteks(adatAwal) {
    const ctx = {
      haid: [], // semua haid (nyata maupun hukmi), kronologis
      nifas: [],
      lastHaidEnd: -Infinity,
      lastJenis: null, // 'haid' | 'nifas'
      adatAwal: null,
    };
    if (adatAwal && adatAwal.aktif && adatAwal.haidHari > 0 && isFinite(Number(adatAwal.mulaiTerakhir))) {
      const mulai = Number(adatAwal.mulaiTerakhir);
      const Ha = Number(adatAwal.haidHari) * HARI;
      const Sa = Math.max(ATURAN.minSuci, Number(adatAwal.suciHari || 0) * HARI || ATURAN.siklusBawaan - Ha);
      ctx.adatAwal = { Ha, Sa };
      ctx.haid.push({ mulai, selesai: mulai + Ha, sumber: 'ingatan', episodeId: 'ingatan' });
      ctx.lastHaidEnd = mulai + Ha;
      ctx.lastJenis = 'haid';
    }
    return ctx;
  }

  function adatUntuk(ctx, s) {
    const nyata = ctx.haid.filter((h) => SUMBER_NYATA.has(h.sumber) && !h.berjalan && !h.proyeksi);
    if (!nyata.length) return { ada: false };
    const catatan = [];
    const base = nyata[nyata.length - 1];
    let Ha = dur(base);
    let sumberHa = 'haid terakhir (' + fmtDurasi(Ha) + ')';
    const pola = deteksiPola(nyata.filter((h) => h.sumber !== 'ingatan').map(dur));
    if (pola) {
      const h = nyata.filter((x) => x.sumber !== 'ingatan')[pola.indeksBerikut];
      Ha = dur(h);
      sumberHa = 'pola berputar ' + pola.urutanHari.join('–') + ' hari (giliran ' + fmtDurasi(Ha) + ')';
    }
    let Sa;
    let sumberSa;
    if (ctx.lastJenis === 'haid' && isFinite(ctx.lastHaidEnd)) {
      Sa = s - ctx.lastHaidEnd;
      sumberSa = 'suci terakhir sebelum darah ini (' + fmtDurasi(Sa) + ')';
    } else {
      const suci = daftarSuci(ctx.haid);
      if (suci.length) {
        Sa = suci[suci.length - 1];
        sumberSa = 'suci terakhir antara dua haid (' + fmtDurasi(Sa) + ')';
      } else if (ctx.adatAwal) {
        Sa = ctx.adatAwal.Sa;
        sumberSa = 'adat suci dari ingatan (' + fmtDurasi(Sa) + ')';
      } else {
        Sa = Math.max(ATURAN.minSuci, ATURAN.siklusBawaan - Ha);
        sumberSa = 'belum ada data suci; memakai siklus 30 hari';
        catatan.push('Lama suci adat belum diketahui, sehingga dipakai perkiraan siklus 30 hari.');
      }
    }
    if (Sa > ATURAN.curigaTerlewat) {
      catatan.push('Suci sebelum darah ini sangat panjang (' + fmtDurasi(Sa) + '). Periksa apakah ada haid yang belum dicatat.');
    }
    return { ada: true, Ha, Sa, sumberHa, sumberSa, pola, catatan };
  }

  function daftarSuci(haidList) {
    const res = [];
    for (let k = 1; k < haidList.length; k++) {
      if (haidList[k].setelahNifas) continue;
      res.push(haidList[k].mulai - haidList[k - 1].selesai);
    }
    return res;
  }

  // ---------- tamyiz (membedakan darah kuat dan lemah) ----------
  function cekTamyiz(chain, opsi) {
    const maxKuat = (opsi && opsi.maxKuat) || ATURAN.maxHaid;
    const jenis = [];
    for (const s of chain) if (!jenis.some((j) => samaJenis(j, s))) jenis.push(jenisDarah(s));
    if (jenis.length < 2) {
      return { sah: false, alasan: 'Darah hanya satu sifat (' + labelDarah(jenis[0] || chain[0]) + '), jadi tidak bisa dibedakan kuat dan lemahnya.' };
    }
    let juara = jenis[0];
    for (const j of jenis.slice(1)) if (bandingDarah(j, juara) > 0) juara = j;

    // susun "run" kuat/lemah berurutan
    const runs = [];
    for (const s of chain) {
      const kuat = samaJenis(s, juara);
      const last = runs[runs.length - 1];
      if (last && last.kuat === kuat) {
        last.segs.push(s);
        last.selesai = Math.max(last.selesai, s.selesai);
      } else runs.push({ kuat, segs: [s], mulai: s.mulai, selesai: s.selesai });
    }

    const catatan = [];
    // aturan tiga tingkat: darah sedang yang bersambung setelah darah terkuat ikut haid
    for (let k = 0; k < runs.length - 1; k++) {
      const r = runs[k];
      const w = runs[k + 1];
      if (!r.kuat || w.kuat) continue;
      const first = w.segs[0];
      const sub = [];
      for (const s of w.segs) {
        if (samaJenis(s, first)) sub.push(s);
        else break;
      }
      const sesudah = w.segs[sub.length];
      if (!sesudah) continue;
      const subSelesai = sub[sub.length - 1].selesai;
      const bersambung = sub[0].mulai - r.selesai < MENIT;
      if (bersambung && bandingDarah(first, sesudah) > 0 && subSelesai - r.mulai <= maxKuat) {
        r.segs.push(...sub);
        r.selesai = subSelesai;
        w.segs = w.segs.slice(sub.length);
        w.mulai = w.segs[0].mulai;
        r.tigaTingkat = true;
        catatan.push(
          'Darah ' + labelDarah(first) + ' bersambung setelah darah terkuat dan lebih kuat dari darah sesudahnya, sehingga ikut dihitung (aturan tiga tingkat darah).'
        );
      }
    }

    const kuatRuns = runs.filter((r) => r.kuat);
    for (const r of kuatRuns) {
      const darah = sum(r.segs, dur);
      if (darah < ATURAN.minHaid) {
        return { sah: false, alasan: 'Darah kuat (' + labelDarah(juara) + ') hanya ' + fmtDurasi(darah) + ', kurang dari sehari semalam.' };
      }
      if (r.selesai - r.mulai > maxKuat) {
        return { sah: false, alasan: 'Darah kuat (' + labelDarah(juara) + ') berlangsung ' + fmtDurasi(r.selesai - r.mulai) + ', melebihi ' + fmtDurasi(maxKuat) + '.' };
      }
    }
    for (let k = 1; k < kuatRuns.length; k++) {
      const jarak = kuatRuns[k].mulai - kuatRuns[k - 1].selesai;
      if (jarak < ATURAN.minSuci) {
        return {
          sah: false,
          konsultasi: true,
          alasan: 'Darah lemah di antara dua darah kuat hanya ' + fmtDurasi(jarak) + ' (kurang dari 15 hari), sehingga syarat tamyiz tidak terpenuhi.',
        };
      }
    }
    const last = kuatRuns[kuatRuns.length - 1];
    const lemahSesudah = chain.filter((s) => s.mulai >= last.selesai);
    const lemahDarah = sum(lemahSesudah, dur);
    const masihMengalir = chain.some((s) => s.berjalan);
    if (lemahDarah < ATURAN.minSuci && masihMengalir) {
      catatan.push('Darah lemah baru ' + fmtDurasi(lemahDarah) + '. Hasil tamyiz ini sementara sampai darah lemah genap 15 hari atau berhenti.');
    }
    return {
      sah: true,
      juara,
      haid: kuatRuns.map((r) => ({ mulai: r.mulai, selesai: r.selesai, sumber: 'tamyiz' })),
      catatan,
    };
  }

  // ---------- haid hukmi berulang (adat atau mubtada'ah) di dalam istihadhah panjang ----------
  function siklusHukmi(chain, s, akhir, Ha, Sa, sumber, now, berjalan) {
    const haid = [];
    const catatan = [];
    const dawr = Ha + Sa;
    for (let k = 0; ; k++) {
      const ws = s + k * dawr;
      if (ws >= akhir) break;
      const we = ws + Ha;
      const potong = chain.filter((x) => x.selesai > ws && x.mulai < we);
      if (!potong.length) continue;
      const a = Math.max(ws, potong[0].mulai);
      let b = Math.min(we, Math.max(...potong.map((x) => x.selesai)));
      const aktif = berjalan && ws <= now && now < we && potong.some((x) => x.berjalan);
      if (aktif) b = we; // darah masih mengalir: haid hukmi berlanjut sampai akhir jatah adat
      const darah = darahDalam(chain, ws, we) + (aktif ? we - now : 0);
      if (darah < ATURAN.minHaid) {
        catatan.push('Pada putaran ke-' + (k + 1) + ' darah di dalam jatah haid kurang dari sehari semalam, sehingga tidak dihitung haid.');
        continue;
      }
      haid.push({ mulai: a, selesai: b, sumber, proyeksi: aktif && b > now });
    }
    return { haid, catatan, berikut: s + Math.ceil((Math.max(now, s) - s) / dawr + 1e-9) * dawr };
  }

  // ---------- proses utama ----------
  function analisis(data, nowArg, opsi) {
    const now = nowArg == null ? Date.now() : Number(nowArg);
    fw = (opsi && opsi.fmtWaktu) || fwBawaan;
    data = data || {};
    const lahir = (data.persalinan || [])
      .map((p) => Number(p.waktu))
      .filter((t) => isFinite(t) && t <= now)
      .sort((a, b) => a - b);
    let q = potongDi(normalisasi(data.darah, now), lahir);

    const ctx = buatKonteks(data.adatAwal);
    const episode = [];
    const nifasDipakai = new Set();
    let urut = 0;

    const awalNifas = (seg) => lahir.find((b) => !nifasDipakai.has(b) && seg.mulai >= b && seg.mulai < b + ATURAN.batasAwalNifas);

    const tambahHaid = (h, episodeId) => {
      const rec = { ...h, episodeId };
      if (ctx.lastJenis === 'nifas') rec.setelahNifas = true;
      ctx.haid.push(rec);
      ctx.lastHaidEnd = h.selesai;
      ctx.lastJenis = 'haid';
    };

    let i = 0;
    while (i < q.length) {
      const seg = q[i];
      const b = seg.bebasNifas ? undefined : awalNifas(seg);
      if (b !== undefined) {
        nifasDipakai.add(b);
        const hasil = prosesNifas(q, i, b);
        q = hasil.q;
        i = hasil.i;
        continue;
      }
      const E = ctx.lastHaidEnd + ATURAN.minSuci;
      if (seg.mulai < E) {
        // darah sebelum genap 15 hari suci: bukan haid (istihadhah)
        const akhir = Math.min(seg.selesai, E);
        const prev = episode[episode.length - 1];
        const potong = { ...seg, selesai: akhir, berjalan: seg.berjalan && akhir === seg.selesai };
        if (prev && prev.jenis === 'istihadhah-suci' && potong.mulai - prev.selesai < ATURAN.minSuci) {
          prev.segmen.push(potong);
          prev.selesai = Math.max(prev.selesai, akhir);
          prev.berjalan = prev.berjalan || potong.berjalan;
          prev.qadha = [{ mulai: prev.qadha[0].mulai, selesai: prev.selesai, alasan: prev.qadha[0].alasan }];
        } else {
          episode.push({
            id: 'e' + ++urut,
            jenis: 'istihadhah-suci',
            mulai: potong.mulai,
            selesai: akhir,
            berjalan: potong.berjalan,
            sementara: false,
            segmen: [potong],
            haid: [],
            nifas: [],
            batasSuci: E,
            dasar: [
              'Haid sebelumnya berakhir ' + fw(ctx.lastHaidEnd) + '.',
              'Darah ini keluar sebelum suci genap 15 hari, sehingga tidak mungkin haid (istihadhah). Tetap wajib salat dan puasa.',
            ],
            catatan: [],
            qadha: [{ mulai: potong.mulai, selesai: akhir, alasan: 'Darah sebelum suci genap 15 hari bukan haid.' }],
          });
        }
        if (seg.selesai > E) {
          q[i] = { ...seg, mulai: E, imkan: true };
        } else i++;
        continue;
      }
      i = prosesHaid(i);
    }

    function prosesHaid(i0) {
      const s = q[i0].mulai;
      const W = s + ATURAN.maxHaid;
      const chain = [];
      let j = i0;
      while (j < q.length && q[j].mulai < W && (j === i0 || q[j].bebasNifas || awalNifas(q[j]) === undefined)) {
        chain.push(q[j]);
        j++;
      }
      let L = Math.max(...chain.map((c) => c.selesai));
      const id = 'e' + ++urut;
      const ep = { id, mulai: s, segmen: chain, haid: [], nifas: [], dasar: [], catatan: [], qadha: [] };
      if (q[i0].imkan) {
        ep.dasar.push('Darah sudah keluar sebelumnya, tetapi baru bisa dihitung haid mulai saat suci genap 15 hari.');
      }

      if (L <= W) {
        const total = sum(chain, dur);
        ep.selesai = L;
        ep.berjalan = chain.some((c) => c.berjalan);
        ep.sementara = ep.berjalan || now < W;
        ep.batas15 = W;
        const adaNaqa = chain.length > 1 && chain.some((c, k) => k > 0 && c.mulai - chain[k - 1].selesai >= MENIT);
        if (total >= ATURAN.minHaid) {
          ep.jenis = 'haid';
          const h = { mulai: s, selesai: L, sumber: 'darah', sementara: ep.sementara, berjalan: ep.berjalan };
          ep.haid.push(h);
          tambahHaid(h, id);
          ep.dasar.push('Darah keluar total ' + fmtDurasi(total) + ' (tidak kurang dari sehari semalam) dan tidak melewati 15 hari, maka seluruhnya haid.');
          if (adaNaqa) ep.dasar.push("Masa bersih di sela-sela darah (naqa') ikut dihitung haid karena diapit darah haid dalam 15 hari (qaul as-sahb).");
          const lemah = chain.filter((c) => WARNA.indexOf(c.warna) <= 1);
          if (lemah.length) ep.dasar.push('Darah kuning/keruh yang keluar di hari-hari yang mungkin haid juga dihukumi haid.');
          if (ep.sementara && !ep.berjalan) {
            ep.catatan.push('Jika darah keluar lagi sebelum ' + fw(W) + ', hukumnya dihitung ulang.');
          }
        } else if (ep.berjalan) {
          ep.jenis = 'menunggu';
          ep.dasar.push('Darah baru ' + fmtDurasi(total) + '. Untuk sementara tinggalkan salat (mungkin haid). Jika berhenti sebelum genap 24 jam, ia bukan haid.');
        } else {
          ep.jenis = 'fasad';
          ep.dasar.push('Total darah hanya ' + fmtDurasi(total) + ', kurang dari sehari semalam, sehingga bukan haid (darah fasad/istihadhah).');
          ep.qadha.push({ mulai: s, selesai: L, alasan: 'Darah kurang dari 24 jam bukan haid.' });
          if (ep.sementara) ep.catatan.push('Jika darah keluar lagi sebelum 15 hari dari awal dan totalnya mencapai 24 jam, seluruhnya menjadi haid.');
        }
        episode.push(ep);
        return j;
      }

      // ---- darah melewati 15 hari: mustahadhah ----
      while (j < q.length && q[j].mulai - L < ATURAN.minSuci && (q[j].bebasNifas || awalNifas(q[j]) === undefined)) {
        chain.push(q[j]);
        L = Math.max(L, q[j].selesai);
        j++;
      }
      ep.jenis = 'istihadhah';
      ep.selesai = L;
      ep.berjalan = chain.some((c) => c.berjalan);
      ep.sementara = ep.berjalan;
      ep.batas15 = W;
      ep.dasar.push('Darah (bersama masa bersih di sela-selanya) melewati 15 hari, maka ia mustahadhah. Haidnya ditentukan menurut jenis mustahadhah.');
      const adaNaqa = chain.some((c, k) => k > 0 && c.mulai - chain[k - 1].selesai >= HARI);
      if (adaNaqa) {
        ep.konsultasi = true;
        ep.catatan.push('Darah terputus-putus lalu melewati 15 hari termasuk kasus rumit. Hasil ini mengikuti kaidah umum; sebaiknya dikonfirmasi kepada ustadzah/kiai.');
      }

      const tam = cekTamyiz(chain);
      const adat = adatUntuk(ctx, s);
      let hasil;
      if (tam.sah) {
        ep.kategori = adat.ada ? 'mutadah-mumayyizah' : 'mubtadaah-mumayyizah';
        ep.dasar.push(
          (adat.ada ? "Mu'tadah mumayyizah: punya adat dan bisa membedakan darah. Menurut pendapat yang kuat, tamyiz didahulukan atas adat." : "Mubtada'ah mumayyizah: baru pertama kali haid dan bisa membedakan darah.") +
            ' Haidnya adalah darah kuat (' + labelDarah(tam.juara) + '), sisanya istihadhah.'
        );
        ep.catatan.push(...tam.catatan);
        hasil = { haid: tam.haid, catatan: [] };
      } else if (adat.ada) {
        ep.kategori = 'mutadah-ghairu-mumayyizah';
        ep.dasar.push('Tidak bisa memakai tamyiz: ' + tam.alasan);
        ep.dasar.push("Mu'tadah ghairu mumayyizah yang ingat adatnya: haid dikembalikan pada adat, yaitu " + fmtDurasi(adat.Ha) + ' haid (' + adat.sumberHa + ') lalu ' + fmtDurasi(adat.Sa) + ' suci (' + adat.sumberSa + '), berulang selama darah terus keluar.');
        ep.catatan.push(...adat.catatan);
        hasil = siklusHukmi(chain, s, L, adat.Ha, adat.Sa, 'adat', now, ep.berjalan);
        ep.adatDipakai = { Ha: adat.Ha, Sa: adat.Sa };
      } else {
        ep.kategori = 'mubtadaah-ghairu-mumayyizah';
        ep.dasar.push('Tidak bisa memakai tamyiz: ' + tam.alasan);
        ep.dasar.push("Mubtada'ah ghairu mumayyizah: haidnya sehari semalam (24 jam) dari awal darah, sucinya 29 hari, berulang selama darah terus keluar.");
        hasil = siklusHukmi(chain, s, L, ATURAN.mubtadaahHaid, ATURAN.mubtadaahSuci, 'mubtadaah', now, ep.berjalan);
        ep.adatDipakai = { Ha: ATURAN.mubtadaahHaid, Sa: ATURAN.mubtadaahSuci };
      }
      if (tam.konsultasi) ep.konsultasi = true;
      ep.catatan.push(...hasil.catatan);
      if (ep.berjalan && ep.adatDipakai) ep.haidBerikutHukmi = hasil.berikut;
      for (const h of hasil.haid) {
        if (ep.berjalan && h.selesai >= now) h.berjalan = true;
        ep.haid.push(h);
        tambahHaid(h, id);
      }
      // salat yang perlu diqadha: darah istihadhah dalam 15 hari pertama (saat itu dikira haid)
      for (const c of chain) {
        const a = c.mulai;
        const bb = Math.min(c.selesai, W);
        if (bb <= a) continue;
        let potong = [[a, bb]];
        for (const h of ep.haid) {
          const n = [];
          for (const [x, y] of potong) {
            if (h.selesai <= x || h.mulai >= y) n.push([x, y]);
            else {
              if (h.mulai > x) n.push([x, h.mulai]);
              if (h.selesai < y) n.push([h.selesai, y]);
            }
          }
          potong = n;
        }
        for (const [x, y] of potong) if (y - x >= MENIT) ep.qadha.push({ mulai: x, selesai: y, alasan: 'Darah istihadhah dalam 15 hari pertama (saat itu dikira haid).' });
      }
      episode.push(ep);
      return j;
    }

    function prosesNifas(qq, i0, b) {
      const s = qq[i0].mulai;
      const batas = b + ATURAN.maxNifas;
      const chain = [];
      let j = i0;
      let L = s;
      while (j < qq.length && qq[j].mulai < batas && (chain.length === 0 || qq[j].mulai - L < ATURAN.minSuci)) {
        chain.push(qq[j]);
        L = Math.max(L, qq[j].selesai);
        j++;
      }
      const id = 'e' + ++urut;
      const ep = {
        id,
        jenis: 'nifas',
        mulai: s,
        selesai: L,
        lahir: b,
        batas60: batas,
        segmen: chain,
        haid: [],
        nifas: [],
        dasar: ['Darah keluar setelah melahirkan (sebelum 15 hari) adalah nifas. Batas maksimal 60 hari dihitung dari waktu melahirkan.'],
        catatan: [],
        qadha: [],
      };
      ep.berjalan = chain.some((c) => c.berjalan);
      if (L <= batas) {
        ep.sementara = ep.berjalan || (now < batas && now < L + ATURAN.minSuci);
        ep.nifas.push({ mulai: s, selesai: L });
        ctx.nifas.push({ mulai: s, selesai: L });
        ctx.lastHaidEnd = L;
        ctx.lastJenis = 'nifas';
        if (chain.length > 1) ep.dasar.push("Masa bersih kurang dari 15 hari di sela darah nifas ikut dihitung nifas.");
        episode.push(ep);
        return { q: qq, i: j };
      }
      // melewati 60 hari
      ep.konsultasi = true;
      ep.sementara = ep.berjalan;
      ep.dasar.push('Darah melewati 60 hari sejak melahirkan, maka ia mustahadhah dalam nifas.');
      let akhirNifas;
      const adatNifas = ctx.nifas.length ? dur(ctx.nifas[ctx.nifas.length - 1]) : null;
      const tam = cekTamyiz(chain.filter((c) => c.mulai < batas), { maxKuat: ATURAN.maxNifas });
      if (tam.sah && tam.haid[0].mulai === s) {
        akhirNifas = tam.haid[0].selesai;
        ep.dasar.push('Nifasnya adalah darah kuat (' + labelDarah(tam.juara) + ').');
      } else if (adatNifas) {
        akhirNifas = s + adatNifas;
        ep.dasar.push('Nifas dikembalikan pada adat nifas sebelumnya (' + fmtDurasi(adatNifas) + ').');
      } else {
        akhirNifas = s;
        ep.dasar.push("Belum punya adat nifas dan tidak bisa membedakan darah: nifasnya hanya sekejap (lahzhah).");
      }
      ep.catatan.push('Kasus nifas melewati 60 hari sebaiknya dikonfirmasi kepada ustadzah/kiai.');
      ep.selesai = Math.max(akhirNifas, s);
      ep.nifas.push({ mulai: s, selesai: akhirNifas });
      ctx.nifas.push({ mulai: s, selesai: akhirNifas });
      ctx.lastHaidEnd = akhirNifas;
      ctx.lastJenis = 'nifas';
      // sisa darah dikembalikan ke antrean sebagai darah biasa
      const sisa = [];
      for (const c of chain) {
        if (c.selesai <= akhirNifas) continue;
        sisa.push({ ...c, mulai: Math.max(c.mulai, akhirNifas), bebasNifas: true });
      }
      ep.segmen = chain.filter((c) => c.mulai < akhirNifas).map((c) => ({ ...c, selesai: Math.min(c.selesai, Math.max(akhirNifas, c.mulai + 1)) }));
      episode.push(ep);
      const baru = qq.slice(0, i0).concat(sisa, qq.slice(j));
      return { q: baru, i: i0 };
    }

    // ---------- ringkasan ----------
    const haidList = ctx.haid;
    const ringkas = ringkasanAdat(haidList, ctx, now, episode);
    const status = statusSekarang(episode, ringkas, ctx, now);
    const qadha = episode.flatMap((e) => e.qadha.map((x) => ({ ...x, episodeId: e.id })));
    return {
      now,
      episode,
      haid: haidList,
      nifas: ctx.nifas,
      siklus: ringkas.siklus,
      adat: ringkas.adat,
      riset: ringkas.riset,
      prediksi: ringkas.prediksi,
      status,
      qadha,
      peringatan: ringkas.peringatan,
    };
  }

  // ---------- statistik & masa pengamatan ----------
  function statistik(arr) {
    if (!arr.length) return null;
    const n = arr.length;
    const rata = sum(arr, (x) => x) / n;
    const sd = Math.sqrt(sum(arr, (x) => (x - rata) * (x - rata)) / n);
    const urut = [...arr].sort((a, b) => a - b);
    const median = n % 2 ? urut[(n - 1) / 2] : (urut[n / 2 - 1] + urut[n / 2]) / 2;
    return { n, rata, sd, min: urut[0], max: urut[n - 1], rentang: urut[n - 1] - urut[0], median, terakhir: arr[n - 1] };
  }

  function ringkasanAdat(haidList, ctx, now, episode) {
    const peringatan = [];
    const nyataSelesai = haidList.filter((h) => (h.sumber === 'darah' || h.sumber === 'tamyiz') && !h.berjalan && !h.proyeksi);
    // siklus: dari awal haid ke awal haid berikutnya, keduanya haid nyata, tanpa nifas di antaranya
    const siklus = [];
    for (let k = 1; k < haidList.length; k++) {
      const a = haidList[k - 1];
      const b = haidList[k];
      if (!(a.sumber === 'darah' || a.sumber === 'tamyiz') || a.berjalan || a.proyeksi) continue;
      if (!(b.sumber === 'darah' || b.sumber === 'tamyiz')) continue;
      if (b.setelahNifas) continue;
      const panjang = b.mulai - a.mulai;
      const item = { mulai: a.mulai, selesaiHaid: a.selesai, lamaHaid: dur(a), lamaSuci: b.mulai - a.selesai, panjang, sumber: a.sumber, sementara: !!a.sementara, terlewat: panjang > ATURAN.curigaTerlewat };
      if (item.terlewat) peringatan.push('Ada jarak ' + fmtDurasi(panjang) + ' antara dua haid (mulai ' + fw(a.mulai) + '). Mungkin ada haid yang belum dicatat; siklus ini tidak dipakai untuk statistik.');
      siklus.push(item);
    }
    const valid = siklus.filter((s) => !s.terlewat);
    const stHaid = statistik(nyataSelesai.map(dur));
    const stSuci = statistik(valid.map((s) => s.lamaSuci));
    const stSiklus = statistik(valid.map((s) => s.panjang));

    // konsistensi
    let polaHaid = null;
    if (stHaid && stHaid.n >= 2) {
      const pola = deteksiPola(nyataSelesai.map(dur));
      if (stHaid.rentang <= ATURAN.toleransiHaid) polaHaid = { kode: 'muttafiqah', label: 'Sama (muttafiqah)' };
      else if (pola) polaHaid = { kode: 'muntazhimah', label: 'Berputar teratur ' + pola.urutanHari.join('–') + ' hari (mukhtalifah muntazhimah)', pola };
      else if (stHaid.rentang <= 2 * HARI) polaHaid = { kode: 'dekat', label: 'Hampir sama (selisih ' + fmtDurasi(stHaid.rentang) + ')' };
      else polaHaid = { kode: 'ghairu', label: 'Berubah-ubah (mukhtalifah ghairu muntazhimah)' };
    }
    let keteraturan = null;
    if (stSiklus && stSiklus.n >= 2) {
      if (stSiklus.rentang <= 2 * HARI) keteraturan = { kode: 'sangat', label: 'Sangat teratur' };
      else if (stSiklus.rentang <= 7 * HARI) keteraturan = { kode: 'teratur', label: 'Teratur' };
      else keteraturan = { kode: 'tidak', label: 'Tidak teratur' };
    }

    // adat fiqih yang berlaku saat ini (dipakai jika suatu saat darah melewati 15 hari)
    const ad = adatUntuk(ctx, now);
    const adatFiqih = ad.ada
      ? {
          Ha: ad.Ha,
          Sa: (() => {
            const suci = valid.map((s) => s.lamaSuci);
            if (suci.length) return suci[suci.length - 1];
            return ctx.adatAwal ? ctx.adatAwal.Sa : null;
          })(),
          sumberHa: ad.sumberHa,
          pola: ad.pola,
        }
      : null;

    // status penetapan adat menurut madzhab
    const nSiklus = valid.length;
    const nHaid = nyataSelesai.length;
    let statusAdat;
    if (nSiklus >= 1) statusAdat = { kode: 'tsabit', label: "Adat sudah tetap (tsabit) menurut madzhab Syafi'i" };
    else if (nHaid >= 1) statusAdat = { kode: 'qadr', label: 'Lama haid sudah diketahui; lama suci menunggu haid berikutnya' };
    else if (ctx.adatAwal) statusAdat = { kode: 'ingatan', label: 'Memakai adat dari ingatan; sedang diverifikasi dengan catatan' };
    else statusAdat = { kode: 'belum', label: 'Adat belum terbentuk' };

    // masa pengamatan
    const pertama = haidList.find((h) => h.sumber === 'darah' || h.sumber === 'tamyiz');
    const rataSiklus = stSiklus ? stSiklus.rata : ATURAN.siklusBawaan;
    const mulaiAmat = pertama ? pertama.mulai : null;
    const tahapDef = [
      { kode: 'haid1', siklus: 0, butuhHaid: 1, judul: 'Haid pertama tercatat lengkap', makna: 'Lama haid (qadr) mulai diketahui.' },
      { kode: 'syafii', siklus: 1, judul: '1 siklus lengkap', makna: "Adat sudah tetap menurut madzhab Syafi'i (cukup sekali): lama haid dan lama suci diketahui." },
      { kode: 'hanafi', siklus: 2, judul: '2 siklus', makna: 'Batas penetapan adat madzhab Hanafi. Mulai bisa dilihat sama atau berubah.' },
      { kode: 'hanbali', siklus: 3, judul: '3 siklus', makna: 'Batas madzhab Hanbali. Kesimpulan kebiasaan sudah cukup kuat (target minimal).' },
      { kode: 'teruji', siklus: 6, judul: '6 siklus', makna: 'Pola berputar dapat dipastikan (terulang 2 kali) dan statistik stabil (target ideal).' },
    ];
    const rataHaid = stHaid ? stHaid.rata : 7 * HARI;
    const tahap = tahapDef.map((t) => {
      const tercapai = t.butuhHaid ? nHaid >= t.butuhHaid : nSiklus >= t.siklus;
      const durasi = t.siklus ? t.siklus * rataSiklus : rataHaid;
      return {
        ...t,
        tercapai,
        mingguPerkiraan: Math.max(1, Math.ceil(durasi / (7 * HARI))),
        tanggalPerkiraan: mulaiAmat != null ? mulaiAmat + durasi : null,
      };
    });
    const target = 6;
    const riset = {
      mulai: mulaiAmat,
      mingguKe: mulaiAmat != null ? Math.floor((now - mulaiAmat) / (7 * HARI)) + 1 : 0,
      siklusLengkap: nSiklus,
      haidLengkap: nHaid,
      rataSiklus,
      rataDariData: !!stSiklus,
      persen: Math.min(100, Math.round((nSiklus / target) * 100)),
      tahap,
      tahapSekarang: [...tahap].reverse().find((t) => t.tercapai) || null,
      tahapBerikut: tahap.find((t) => !t.tercapai) || null,
      mingguMinimal: Math.ceil((3 * rataSiklus) / (7 * HARI)),
      mingguIdeal: Math.ceil((6 * rataSiklus) / (7 * HARI)),
      mingguSyafii: Math.ceil(rataSiklus / (7 * HARI)),
    };

    // prediksi haid berikutnya
    let prediksi = null;
    const terakhir = [...haidList].reverse().find((h) => h.sumber === 'darah' || h.sumber === 'tamyiz' || h.sumber === 'ingatan');
    const sedangIstihadhah = episode.length && episode[episode.length - 1].jenis === 'istihadhah' && episode[episode.length - 1].berjalan;
    if (sedangIstihadhah && episode[episode.length - 1].haidBerikutHukmi) {
      const e = episode[episode.length - 1];
      prediksi = { metode: 'adat-istihadhah', mulai: e.haidBerikutHukmi, selesai: e.haidBerikutHukmi + e.adatDipakai.Ha, rentang: 0, keterangan: 'Jika darah istihadhah terus keluar, haid berikutnya menurut adat.' };
    } else if (terakhir) {
      const tiga = valid.slice(-3).map((s) => s.panjang);
      let panjang;
      let metode;
      if (tiga.length) {
        panjang = sum(tiga, (x) => x) / tiga.length;
        metode = 'rata-rata ' + tiga.length + ' siklus terakhir';
      } else if (ctx.adatAwal) {
        panjang = ctx.adatAwal.Ha + ctx.adatAwal.Sa;
        metode = 'adat dari ingatan';
      } else {
        panjang = ATURAN.siklusBawaan;
        metode = 'perkiraan umum 30 hari (belum ada data siklus)';
      }
      let mulai = terakhir.mulai + panjang;
      const lama = stHaid ? stHaid.rata : terakhir.selesai - terakhir.mulai;
      const rentang = stSiklus && stSiklus.n >= 2 ? Math.max(HARI, stSiklus.sd) : 3 * HARI;
      const terlambat = now > mulai + rentang && !episode.some((e) => e.mulai > terakhir.selesai && e.jenis !== 'istihadhah-suci');
      prediksi = { metode, mulai, selesai: mulai + lama, rentang, terlambat, menurutAdatTerakhir: valid.length ? terakhir.mulai + valid[valid.length - 1].panjang : null };
    }

    return {
      siklus,
      adat: { status: statusAdat, haid: stHaid, suci: stSuci, siklus: stSiklus, polaHaid, keteraturan, fiqih: adatFiqih },
      riset,
      prediksi,
      peringatan,
    };
  }

  // ---------- status saat ini ----------
  function statusSekarang(episode, ringkas, ctx, now) {
    const e = episode[episode.length - 1];
    if (!e) {
      return { kode: 'kosong', judul: 'Belum ada catatan', keterangan: 'Catat saat darah mulai keluar. Sistem akan menghitung haid, suci, dan adat Anda.' };
    }
    const dalam = (list) => list.find((p) => p.mulai <= now && now < p.selesai);
    if (e.berjalan) {
      if (e.jenis === 'nifas') {
        return { kode: 'nifas', judul: 'Nifas hari ke-' + (Math.floor((now - e.mulai) / HARI) + 1), keterangan: 'Batas maksimal nifas 60 hari dari melahirkan.', episode: e, batas: [{ label: 'Batas 60 hari', waktu: e.batas60 }] };
      }
      if (e.jenis === 'menunggu') {
        return {
          kode: 'menunggu',
          judul: 'Darah keluar · belum 24 jam',
          keterangan: 'Untuk sementara tinggalkan salat dan puasa. Jika darah berhenti sebelum 24 jam, ia bukan haid dan salat yang ditinggalkan wajib diqadha.',
          episode: e,
          batas: [
            { label: '24 jam', waktu: e.mulai + ATURAN.minHaid },
            { label: 'Batas 15 hari', waktu: e.batas15 },
          ],
        };
      }
      if (e.jenis === 'haid') {
        return {
          kode: 'haid',
          judul: 'Haid hari ke-' + (Math.floor((now - e.mulai) / HARI) + 1),
          keterangan: 'Jika darah melewati batas 15 hari, sistem menghitung ulang dan menetapkan haid menurut tamyiz atau adat.',
          episode: e,
          batas: [{ label: 'Batas 15 hari', waktu: e.batas15 }],
        };
      }
      if (e.jenis === 'istihadhah-suci') {
        return {
          kode: 'istihadhah',
          judul: 'Istihadhah',
          keterangan: 'Darah ini keluar sebelum suci genap 15 hari dari haid sebelumnya, jadi bukan haid. Tetap salat dan puasa. Jika darah masih keluar setelah suci genap 15 hari, sistem mulai menghitungnya sebagai kemungkinan haid.',
          episode: e,
          batas: [{ label: 'Suci genap 15 hari', waktu: e.batasSuci }],
        };
      }
      if (e.jenis === 'istihadhah') {
        const h = dalam(e.haid);
        if (h) {
          return {
            kode: 'haid',
            judul: 'Haid (menurut ' + (h.sumber === 'tamyiz' ? 'tamyiz' : h.sumber === 'adat' ? 'adat' : 'hukum mubtada\'ah') + ')',
            keterangan: 'Darah sedang istihadhah, tetapi waktu ini masuk jatah haid Anda. Setelah ' + fw(h.selesai) + ' wajib mandi dan salat walaupun darah masih keluar.',
            episode: e,
            batas: [{ label: 'Akhir haid', waktu: h.selesai }],
          };
        }
        return {
          kode: 'istihadhah',
          judul: 'Istihadhah',
          keterangan: 'Darah yang keluar sekarang bukan haid. Wajib salat dan puasa; berwudhu setiap akan salat fardhu setelah membersihkan dan menyumbat darah.',
          episode: e,
          batas: e.haidBerikutHukmi ? [{ label: 'Haid berikutnya (adat)', waktu: e.haidBerikutHukmi }] : [],
        };
      }
    }
    // tidak sedang keluar darah
    if (e.jenis === 'haid' && e.sementara) {
      return {
        kode: 'naqa',
        judul: 'Darah berhenti',
        keterangan: "Wajib mandi lalu salat. Jika darah keluar lagi sebelum batas 15 hari, masa bersih ini (naqa') ikut terhitung haid.",
        episode: e,
        batas: [{ label: 'Batas 15 hari', waktu: e.batas15 }],
      };
    }
    if (e.jenis === 'fasad' && e.sementara) {
      return {
        kode: 'suci',
        judul: 'Darah berhenti sebelum 24 jam',
        keterangan: 'Darah ini bukan haid karena kurang dari sehari semalam. Wajib salat; salat yang ditinggalkan selama darah keluar wajib diqadha. Jika darah keluar lagi sebelum batas 15 hari dan totalnya mencapai 24 jam, seluruhnya menjadi haid.',
        episode: e,
        batas: [{ label: 'Batas 15 hari', waktu: e.batas15 }],
      };
    }
    if (e.jenis === 'nifas' && e.sementara) {
      return { kode: 'naqa', judul: 'Darah nifas berhenti', keterangan: 'Wajib mandi lalu salat. Jika darah keluar lagi sebelum 15 hari dan masih dalam 60 hari, ia tetap nifas.', episode: e, batas: [{ label: 'Batas 60 hari', waktu: e.batas60 }] };
    }
    const lastHaid = [...ctx.haid].reverse().find((h) => h.selesai <= now);
    const sejak = lastHaid ? now - lastHaid.selesai : null;
    return {
      kode: 'suci',
      judul: 'Suci',
      keterangan: sejak != null ? 'Suci sejak ' + fmtDurasi(sejak) + ' yang lalu.' : 'Tidak sedang haid.',
      episode: e,
      batas: ringkas.prediksi ? [{ label: 'Perkiraan haid', waktu: ringkas.prediksi.mulai }] : [],
    };
  }

  return { analisis, ATURAN, WARNA, LABEL_WARNA, labelDarah, bandingDarah, cekTamyiz, deteksiPola, fmtDurasi, statistik, JAM, HARI, MENIT };
});
