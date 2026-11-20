/* Catatan Udzur — antarmuka. Perhitungan fiqih ada di engine.js. */
(function () {
  'use strict';
  const E = window.UdzurEngine;
  const { HARI, JAM } = E;
  const KUNCI = 'catatan-udzur-v1';
  const KOSONG = () => ({ versi: 1, darah: [], persalinan: [], adatAwal: null, diperbarui: 0 });

  // ---------- util ----------
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  const fmt = (o) => new Intl.DateTimeFormat('id-ID', o);
  const F = {
    tgl: fmt({ weekday: 'short', day: 'numeric', month: 'short' }),
    tglJam: fmt({ day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }),
    tglJamTh: fmt({ day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    tglTh: fmt({ day: 'numeric', month: 'short', year: 'numeric' }),
    hariTgl: fmt({ weekday: 'long', day: 'numeric', month: 'long' }),
    bulan: fmt({ month: 'long', year: 'numeric' }),
    jam: fmt({ hour: '2-digit', minute: '2-digit' }),
  };
  const thIni = () => new Date().getFullYear();
  const wkt = (ms) => (new Date(ms).getFullYear() === thIni() ? F.tglJam : F.tglJamTh).format(ms);
  const tgl = (ms) => (new Date(ms).getFullYear() === thIni() ? F.tgl : F.tglTh).format(ms);
  const dur = E.fmtDurasi;
  const hariDes = (ms) => (ms / HARI).toLocaleString('id-ID', { maximumFractionDigits: 1 });
  const awalHari = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const keInput = (ms) => {
    const d = new Date(ms);
    const p = (n) => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  const dariInput = (v) => (v ? new Date(v).getTime() : NaN);

  const ICON = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    drop: '<path d="M12 2.7s6 6.6 6 11.3a6 6 0 0 1-12 0c0-4.7 6-11.3 6-11.3z"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="3"/>',
    swap: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    alert: '<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5v.5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    chevL: '<path d="M15 6l-6 6 6 6"/>',
    baby: '<circle cx="12" cy="7" r="3.5"/><path d="M5 21c0-4 3-7 7-7s7 3 7 7"/>',
    down: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    up: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  };
  const ic = (n) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>';

  const TABS = [
    { id: 'hari-ini', label: 'Hari ini', icon: 'home' },
    { id: 'riwayat', label: 'Riwayat', icon: 'list' },
    { id: 'adat', label: 'Adat', icon: 'chart' },
    { id: 'kalender', label: 'Kalender', icon: 'cal' },
    { id: 'panduan', label: 'Panduan', icon: 'book' },
  ];

  // ---------- data & penyimpanan ----------
  function validasi(d) {
    if (!d || typeof d !== 'object') return null;
    const out = KOSONG();
    out.darah = Array.isArray(d.darah)
      ? d.darah
          .filter((x) => x && isFinite(Number(x.mulai)))
          .map((x) => ({
            id: String(x.id || uid()),
            mulai: Number(x.mulai),
            selesai: x.selesai == null ? null : Number(x.selesai),
            warna: E.WARNA.includes(x.warna) ? x.warna : 'merah',
            kental: !!x.kental,
            bau: !!x.bau,
            catatan: x.catatan ? String(x.catatan).slice(0, 500) : '',
          }))
      : [];
    out.persalinan = Array.isArray(d.persalinan)
      ? d.persalinan.filter((x) => x && isFinite(Number(x.waktu))).map((x) => ({ id: String(x.id || uid()), waktu: Number(x.waktu), catatan: x.catatan ? String(x.catatan).slice(0, 300) : '' }))
      : [];
    if (d.adatAwal && typeof d.adatAwal === 'object') {
      out.adatAwal = {
        aktif: !!d.adatAwal.aktif,
        haidHari: Number(d.adatAwal.haidHari) || 0,
        suciHari: Number(d.adatAwal.suciHari) || 0,
        mulaiTerakhir: Number(d.adatAwal.mulaiTerakhir) || null,
      };
    }
    out.diperbarui = Number(d.diperbarui) || 0;
    return out;
  }
  const punyaIsi = (d) => d && (d.darah.length || d.persalinan.length || (d.adatAwal && d.adatAwal.aktif));

  const Store = {
    ref: null,
    timer: null,
    sibuk: false,
    ulang: false,
    muat() {
      try {
        const raw = localStorage.getItem(KUNCI);
        if (raw) return validasi(JSON.parse(raw));
      } catch (e) { /* penyimpanan tidak tersedia */ }
      return null;
    },
    simpanLokal(d) {
      try { localStorage.setItem(KUNCI, JSON.stringify(d)); } catch (e) { /* abaikan */ }
    },
    jadwal() {
      if (!this.ref) return;
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.kirim(), 1200);
    },
    async kirim() {
      if (!this.ref) return;
      if (this.sibuk) { this.ulang = true; return; }
      this.sibuk = true;
      try {
        await this.ref.set(JSON.parse(JSON.stringify(data)));
        setSync('akun');
      } catch (e) {
        if (e && e.code === 'invalid_argument') { this.ref = null; setSync('lokal'); toast('Akun ini tidak bisa menyimpan ke cloud; data disimpan di perangkat.'); }
        else setSync('gagal');
      } finally {
        this.sibuk = false;
        if (this.ulang) { this.ulang = false; this.kirim(); }
      }
    },
  };

  let data = Store.muat() || KOSONG();
  let demo = null; // berisi data asli saat mode contoh aktif
  let syncState = 'lokal';
  let calBulan = null;
  let calPilih = null;
  let konfirmasiHapus = null;

  function setSync(s) {
    syncState = s;
    const el = $('#sync');
    if (!el) return;
    const teks = { lokal: 'Tersimpan di perangkat', akun: 'Tersimpan di akun', menyambung: 'Menyambung…', lambat: 'Akun belum terjangkau', gagal: 'Gagal menyimpan ke akun', contoh: 'Mode contoh' };
    const st = demo ? 'contoh' : s;
    el.dataset.s = st;
    el.lastElementChild.textContent = teks[st] || teks.lokal;
  }

  function ubah(fn, pesan) {
    fn(data);
    data.diperbarui = Date.now();
    if (!demo) {
      Store.simpanLokal(data);
      Store.jadwal();
    }
    render();
    if (pesan) toast(pesan);
  }

  async function hubungkanAkun() {
    const C = window.claude;
    if (!C || typeof C.use !== 'function') return;
    try {
      const [db, user] = await Promise.all([C.use('db'), C.use('user')]);
      if (!db || !user) return;
      const id = await user.id();
      if (!id) return;
      const ref = db.doc('data/users/' + id + '/catatan');
      setSync('menyambung');
      const tunda = setTimeout(() => setSync('lambat'), 10000);
      const snap = await ref.get();
      clearTimeout(tunda);
      Store.ref = ref;
      const remote = snap.exists ? validasi(snap.data()) : null;
      const lokal = demo || data;
      if (remote && (remote.diperbarui || 0) >= (lokal.diperbarui || 0)) {
        if (demo) demo = remote;
        else data = remote;
        Store.simpanLokal(remote);
        render();
        setSync('akun');
      } else if (punyaIsi(lokal)) {
        if (!demo) await Store.kirim();
        else setSync('akun');
      } else setSync('akun');
      ref.onSnapshot(
        (s) => {
          if (!s.exists || s.metadata.hasPendingWrites) return;
          const r = validasi(s.data());
          if (!r || demo) return;
          if ((r.diperbarui || 0) > (data.diperbarui || 0)) {
            data = r;
            Store.simpanLokal(r);
            render();
          }
        },
        () => setSync('gagal')
      );
    } catch (e) {
      setSync(Store.ref ? 'gagal' : 'lokal');
    }
  }

  // ---------- data contoh ----------
  function buatContoh() {
    const now = Date.now();
    const darah = [];
    const tambah = (mulai, lamaJam, warna) => {
      darah.push({ id: uid(), mulai, selesai: lamaJam == null ? null : mulai + lamaJam * JAM, warna, kental: warna === 'hitam', bau: false, catatan: '' });
      return lamaJam == null ? null : mulai + lamaJam * JAM;
    };
    const haid = (hariLalu, jam, pola) => {
      let t = awalHari(now - hariLalu * HARI) + jam * JAM;
      for (const [warna, lama] of pola) t = tambah(t, lama, warna);
    };
    haid(150, 5.7, [['hitam', 46], ['merah', 70], ['kuning', 40]]);
    haid(120, 21.25, [['hitam', 40], ['merah', 72], ['kuning', 36]]);
    haid(91, 13.5, [['hitam', 44], ['merah', 76], ['kuning', 34]]);
    haid(63, 4.75, [['hitam', 144], ['kuning', 240]]); // darah 16 hari: istihadhah, haid menurut tamyiz
    haid(30, 19.9, [['hitam', 42], ['merah', 70], ['kuning', 38]]);
    haid(2, 6.25, [['hitam', null]]);
    // darah yang sedang berjalan harus dimulai sebelum sekarang
    const last = darah[darah.length - 1];
    if (last.mulai > now) last.mulai = now - 40 * JAM;
    return { versi: 1, darah, persalinan: [], adatAwal: null, diperbarui: now };
  }

  // ---------- analisis ----------
  let A = null;
  function analisa() {
    A = E.analisis(data, Date.now(), { fmtWaktu: wkt });
    return A;
  }
  const berjalan = () => data.darah.find((d) => d.selesai == null);

  // ---------- teks hukum ----------
  const ARAB = { haid: 'حيض', menunggu: 'حيض', istihadhah: 'استحاضة', suci: 'طهر', naqa: 'نقاء', nifas: 'نفاس', kosong: 'عادة' };
  const LABEL_STATUS = { haid: 'Haid', menunggu: 'Kemungkinan haid', istihadhah: 'Istihadhah', suci: 'Suci', naqa: "Naqa'", nifas: 'Nifas', kosong: 'Mulai' };

  function daftarHukum(kode) {
    const Y = (j, p) => ({ t: 'ya', j, p });
    const N = (j, p) => ({ t: 'tidak', j, p });
    const C = (j, p) => ({ t: 'catat', j, p });
    if (kode === 'haid' || kode === 'nifas') {
      return [
        N('Salat', 'Tidak wajib dan tidak sah, juga tidak perlu diqadha.'),
        N('Puasa', 'Tidak sah. Puasa Ramadhan yang ditinggalkan wajib diqadha.'),
        N('Hubungan suami-istri', 'Haram, termasuk bersentuhan tanpa penghalang di antara pusar dan lutut.'),
        N('Menyentuh mushaf & membaca Al-Qur\'an', 'Haram dengan niat membaca. Dzikir dan doa tetap boleh.'),
        N('Berdiam di masjid & thawaf', 'Haram.'),
        C('Setelah darah berhenti', 'Wajib mandi besar sebelum salat.'),
      ];
    }
    if (kode === 'menunggu') {
      return [
        C('Salat', 'Tinggalkan dulu. Jika darah berhenti sebelum 24 jam, salat yang ditinggalkan wajib diqadha.'),
        C('Puasa', 'Tinggalkan dulu. Jika ternyata bukan haid, puasa wajib tetap harus diqadha.'),
        N('Hubungan suami-istri', 'Dihindari karena darah ini mungkin haid.'),
        C('Catat jam berhenti', 'Penentuan 24 jam memakai jam, jadi catat waktu berhenti setepat mungkin.'),
      ];
    }
    if (kode === 'naqa') {
      return [
        Y('Salat', 'Wajib mandi besar lalu salat seperti biasa.'),
        Y('Puasa', 'Wajib (jika Ramadhan). Bila darah kembali dalam batas 15 hari, puasa di masa bersih ini wajib diqadha.'),
        C('Hubungan suami-istri', 'Boleh setelah mandi, tetapi masa ini bisa terhitung haid bila darah kembali sebelum batas 15 hari.'),
        Y('Membaca Al-Qur\'an & masjid', 'Boleh setelah mandi.'),
      ];
    }
    if (kode === 'istihadhah') {
      return [
        Y('Salat', 'Wajib. Bersihkan darah, pakai pembalut/penyumbat, berwudhu setelah masuk waktu, lalu segera salat. Satu wudhu untuk satu salat fardhu.'),
        Y('Puasa', 'Wajib dan sah.'),
        Y('Hubungan suami-istri', 'Boleh.'),
        Y('Membaca Al-Qur\'an & masjid', 'Boleh, dalam keadaan suci dari hadats dan aman dari mengotori masjid.'),
      ];
    }
    return [
      Y('Salat & puasa', 'Wajib seperti biasa.'),
      Y('Ibadah lain', 'Tidak ada larangan.'),
      C('Tetap mencatat', 'Catat setiap darah atau flek yang keluar, termasuk warna dan jamnya.'),
    ];
  }

  function htmlHukum(kode) {
    return '<ul class="hukum">' + daftarHukum(kode).map((h) => '<li class="' + h.t + '"><span class="ic">' + ic(h.t === 'ya' ? 'check' : h.t === 'tidak' ? 'x' : 'info') + '</span><div><b>' + esc(h.j) + '</b><p>' + esc(h.p) + '</p></div></li>').join('') + '</ul>';
  }

  // ---------- komponen ----------
  function trackBatas(a) {
    const s = a.status;
    const e = s.episode;
    if (!e || !e.batas15 || !['haid', 'menunggu', 'naqa'].includes(s.kode)) return '';
    const total = 15 * HARI;
    const pct = (ms) => Math.max(0, Math.min(100, ((ms - e.mulai) / total) * 100));
    let ticks = '';
    for (let d = 1; d < 15; d++) ticks += '<span class="tick" style="left:' + ((d / 15) * 100).toFixed(3) + '%"></span>';
    const blood = e.segmen
      .map((g) => '<span class="blood sw ' + g.warna + '" style="left:' + pct(g.mulai).toFixed(2) + '%;width:' + Math.max(0.6, pct(g.selesai) - pct(g.mulai)).toFixed(2) + '%"></span>')
      .join('');
    const posNow = pct(a.now);
    const lewat24 = a.now - e.mulai >= HARI;
    return (
      '<div class="track" aria-label="Batas waktu haid">' +
      '<div class="track-bar">' + ticks + blood + '<span class="m24" style="left:' + ((1 / 15) * 100).toFixed(2) + '%"></span><span class="now" style="left:calc(' + posNow.toFixed(2) + '% - 1px)"></span></div>' +
      '<div class="track-lbl"><span style="left:0">Mulai<br><b>' + esc(wkt(e.mulai)) + '</b></span>' +
      '<span style="right:0;text-align:right">Batas 15 hari<br><b>' + esc(wkt(e.batas15)) + '</b></span></div>' +
      '<p class="small muted" style="margin-top:2px">' + (lewat24 ? 'Sudah melewati 24 jam (' + esc(wkt(e.mulai + HARI)) + '), jadi syarat minimal haid terpenuhi.' : 'Genap 24 jam pada <b style="color:var(--ink)">' + esc(wkt(e.mulai + HARI)) + '</b>. Sebelum itu belum pasti haid.') + '</p>' +
      '</div>'
    );
  }

  function tombolAksi() {
    const b = berjalan();
    if (b) {
      return (
        '<div class="actions"><button class="btn primary big" data-aksi="berhenti">' + ic('stop') + 'Darah berhenti</button>' +
        '<button class="btn big" data-aksi="ganti">' + ic('swap') + 'Warna/sifat berubah</button></div>'
      );
    }
    return '<div class="actions"><button class="btn blood big" data-aksi="mulai">' + ic('drop') + 'Darah keluar</button><button class="btn big" data-aksi="manual">' + ic('plus') + 'Catat yang lalu</button></div>';
  }

  function kartuRisetMini(a) {
    const r = a.riset;
    let prog = '';
    for (let k = 0; k < 6; k++) prog += '<i class="' + (k < r.siklusLengkap ? 'on' : '') + '"></i>';
    const next = r.tahapBerikut;
    return (
      '<a class="card" href="#adat" style="text-decoration:none;color:inherit;display:block">' +
      '<div class="row" style="justify-content:space-between"><span class="label">Masa pengamatan</span><span class="small muted">' + (r.mulai ? 'Minggu ke-' + r.mingguKe : 'Belum dimulai') + '</span></div>' +
      '<div class="big-num" style="margin-top:6px">' + r.siklusLengkap + '<small>/ 6 siklus</small></div>' +
      '<div class="prog">' + prog + '</div>' +
      '<p class="small muted">' + (next ? 'Berikutnya: <b style="color:var(--ink)">' + esc(next.judul) + '</b> — ' + esc(next.makna) : 'Pengamatan ideal tercapai. Adat Anda sudah teruji.') + '</p>' +
      '</a>'
    );
  }

  function kartuPrediksi(a) {
    const p = a.prediksi;
    if (!p) return '<div class="card"><span class="label">Perkiraan haid berikutnya</span><p class="muted small" style="margin-top:8px">Muncul setelah ada satu haid tercatat.</p></div>';
    const ket = p.metode === 'adat-istihadhah' ? p.keterangan : 'Dari ' + p.metode + '.';
    return (
      '<div class="card"><span class="label">Perkiraan haid berikutnya</span>' +
      '<div class="big-num" style="margin-top:6px">' + esc(tgl(p.mulai)) + '</div>' +
      '<p class="small muted">' + (p.rentang ? '± ' + esc(dur(p.rentang)) + ' · ' : '') + esc(ket) + '</p>' +
      (p.terlambat ? '<div class="note" style="margin-top:10px">' + ic('alert') + '<span>Sudah lewat dari perkiraan. Ini wajar terjadi; tetap catat bila darah keluar.</span></div>' : '') +
      '</div>'
    );
  }

  function kartuQadha(a) {
    const batas = a.now - 120 * HARI;
    const list = a.qadha.filter((q) => q.selesai >= batas);
    if (!list.length) return '';
    return (
      '<div class="card"><div class="card-head"><h2>Salat yang perlu diqadha</h2><span class="chip warn">' + list.length + ' rentang</span></div>' +
      '<p class="small muted" style="margin-bottom:8px">Jika pada rentang ini Anda meninggalkan salat karena mengira haid, salat fardhu yang waktunya masuk di dalamnya wajib diqadha. Puasa wajib yang ditinggalkan juga diqadha.</p>' +
      '<ul class="segs">' + list.map((q) => '<li><span class="sw" style="background:var(--istihadhah)"></span><div><b>' + esc(wkt(q.mulai)) + ' – ' + esc(wkt(q.selesai)) + '</b><div class="small muted">' + esc(q.alasan) + ' (' + esc(dur(q.selesai - q.mulai)) + ')</div></div><span></span></li>').join('') + '</ul></div>'
    );
  }

  function catatanPeringatan(a) {
    const out = [];
    const e = a.status.episode;
    if (e && e.konsultasi) out.push('<div class="note">' + ic('alert') + '<span>Kasus darah terakhir termasuk rumit. Lihat penjelasannya di Riwayat dan sebaiknya konfirmasikan kepada ustadzah/kiai.</span></div>');
    for (const p of a.peringatan.slice(-2)) out.push('<div class="note">' + ic('alert') + '<span>' + esc(p) + '</span></div>');
    return out.join('');
  }

  // ---------- views ----------
  function viewHariIni(a) {
    if (a.status.kode === 'kosong' && !punyaIsi(data)) return viewKosong(a);
    const s = a.status;
    const k = s.kode;
    const batasChips = (s.batas || []).filter((b) => !(s.episode && s.episode.batas15 && b.waktu === s.episode.batas15 && ['haid', 'menunggu', 'naqa'].includes(k)));
    return (
      '<div class="stack">' +
      '<section class="card status" data-k="' + k + '">' +
      '<div class="row" style="justify-content:space-between"><span class="pill"><span class="ar" lang="ar">' + ARAB[k] + '</span>' + esc(LABEL_STATUS[k]) + '</span><span class="small muted">' + esc(F.hariTgl.format(a.now)) + ', ' + esc(F.jam.format(a.now)) + '</span></div>' +
      '<h2 class="judul">' + esc(s.judul) + '</h2>' +
      '<p class="ket">' + esc(s.keterangan) + '</p>' +
      trackBatas(a) +
      (batasChips.length ? '<div class="row" style="margin-top:12px">' + batasChips.map((b) => '<span class="chip">' + ic('clock').replace('<svg', '<svg width="14" height="14"') + esc(b.label) + ': ' + esc(wkt(b.waktu)) + '</span>').join('') + '</div>' : '') +
      tombolAksi() +
      '</section>' +
      catatanPeringatan(a) +
      '<section class="card"><div class="card-head"><h2>Yang berlaku sekarang</h2></div>' + htmlHukum(k) + '</section>' +
      '<div class="grid2">' + kartuPrediksi(a) + kartuRisetMini(a) + '</div>' +
      kartuQadha(a) +
      '</div>'
    );
  }

  function viewKosong(a) {
    const r = a.riset;
    return (
      '<div class="stack">' +
      '<section class="card empty">' +
      '<span class="label">Mulai pengamatan</span>' +
      '<p class="empty-title" style="margin-top:8px">Kenali adat haid Anda dari catatan, bukan dari ingatan.</p>' +
      '<p class="muted" style="max-width:60ch">Setiap kali darah keluar, catat jam mulai, warnanya, dan jam berhenti. Sistem menghitung haid, suci, dan istihadhah menurut fiqih Syafi\'i, lalu menyimpulkan kebiasaan Anda setelah beberapa siklus.</p>' +
      '<div class="actions"><button class="btn blood big" data-aksi="mulai">' + ic('drop') + 'Darah keluar sekarang</button><button class="btn big" data-aksi="manual">' + ic('plus') + 'Catat haid yang lalu</button></div>' +
      '<div class="row" style="margin-top:12px"><button class="btn ghost sm" data-aksi="adat-awal">Isi adat dari ingatan</button><button class="btn ghost sm" data-aksi="contoh">Lihat contoh 6 bulan</button></div>' +
      '</section>' +
      '<section class="card"><div class="card-head"><h2>Rencana pengamatan</h2><span class="chip">siklus umum ±30 hari</span></div>' +
      '<p class="small muted" style="margin-bottom:6px">Perkiraan waktu dihitung dari haid pertama yang Anda catat dan akan menyesuaikan dengan siklus Anda sendiri.</p>' +
      htmlTahap(r) +
      '</section>' +
      '</div>'
    );
  }

  function htmlTahap(r) {
    const nextKode = r.tahapBerikut && r.tahapBerikut.kode;
    return (
      '<ol class="steps">' +
      r.tahap
        .map((t, k) => {
          const cls = t.tercapai ? 'on' : t.kode === nextKode ? 'next' : '';
          const when = t.tercapai
            ? '<b>Tercapai</b>'
            : '<b>±' + t.mingguPerkiraan + ' minggu</b>' + (t.tanggalPerkiraan ? '<br>' + esc(tgl(t.tanggalPerkiraan)) : '');
          return '<li class="' + cls + '"><span class="dot">' + (t.tercapai ? ic('check') : k + 1) + '</span><div><b>' + esc(t.judul) + '</b><span class="small muted">' + esc(t.makna) + '</span></div><div class="when">' + when + '</div></li>';
        })
        .join('') +
      '</ol>'
    );
  }

  function labelEpisode(e) {
    const map = {
      haid: ['haid', 'Haid'],
      menunggu: ['haid', 'Belum 24 jam'],
      fasad: ['istihadhah', 'Bukan haid (< 24 jam)'],
      istihadhah: ['istihadhah', 'Istihadhah'],
      'istihadhah-suci': ['istihadhah', 'Istihadhah (suci belum 15 hari)'],
      nifas: ['nifas', 'Nifas'],
    };
    const kat = {
      'mubtadaah-mumayyizah': "Mubtada'ah mumayyizah",
      'mubtadaah-ghairu-mumayyizah': "Mubtada'ah ghairu mumayyizah",
      'mutadah-mumayyizah': "Mu'tadah mumayyizah",
      'mutadah-ghairu-mumayyizah': "Mu'tadah ghairu mumayyizah",
    };
    const [c, l] = map[e.jenis] || ['', e.jenis];
    let html = '<span class="chip ' + c + '">' + esc(l) + '</span>';
    if (e.kategori) html += '<span class="chip">' + esc(kat[e.kategori]) + '</span>';
    if (e.sementara) html += '<span class="chip">Sementara</span>';
    if (e.konsultasi) html += '<span class="chip warn">Perlu konsultasi</span>';
    return html;
  }

  function stripEpisode(e) {
    const a = e.mulai;
    const b = Math.max(e.selesai, ...e.haid.map((h) => h.selesai), ...e.nifas.map((h) => h.selesai), a + HARI);
    const span = b - a;
    const pos = (x) => (((x - a) / span) * 100).toFixed(2);
    const w = (x, y) => Math.max(0.5, ((y - x) / span) * 100).toFixed(2);
    const blood = e.segmen.map((g) => '<span class="sw ' + g.warna + '" style="left:' + pos(g.mulai) + '%;width:' + w(g.mulai, g.selesai) + '%;border-radius:0;box-shadow:none"></span>').join('');
    let law = '';
    for (const g of e.segmen) law += '<span style="left:' + pos(g.mulai) + '%;width:' + w(g.mulai, g.selesai) + '%;background:var(--istihadhah)"></span>';
    for (const h of e.haid) law += '<span style="left:' + pos(h.mulai) + '%;width:' + w(h.mulai, h.selesai) + '%;background:var(--haid)' + (h.proyeksi ? ';opacity:.5' : '') + '"></span>';
    for (const h of e.nifas) law += '<span style="left:' + pos(h.mulai) + '%;width:' + w(h.mulai, h.selesai) + '%;background:var(--nifas)"></span>';
    return (
      '<div class="strip" aria-hidden="true"><div class="lane">' + blood + '</div><div class="lane law">' + law + '</div>' +
      '<div class="legend"><span>' + esc(tgl(a)) + '</span><span>' + esc(dur(span)) + '</span><span>' + esc(tgl(b)) + '</span></div></div>'
    );
  }

  function viewRiwayat(a) {
    const eps = [...a.episode].reverse();
    const byId = new Map(data.darah.map((d) => [d.id, d]));
    const kartu = eps
      .map((e) => {
        const ids = [...new Set(e.segmen.map((g) => g.id))];
        const segs = ids
          .map((id) => byId.get(id))
          .filter(Boolean)
          .map((d) => {
            const sel = d.selesai == null ? 'masih keluar' : wkt(d.selesai);
            return '<li><span class="sw ' + d.warna + '"></span><div><b>' + esc(E.labelDarah(d)) + '</b><div class="small muted">' + esc(wkt(d.mulai)) + ' – ' + esc(sel) + (d.selesai != null ? ' · ' + esc(dur(d.selesai - d.mulai)) : '') + '</div>' + (d.catatan ? '<div class="small">' + esc(d.catatan) + '</div>' : '') + '</div><button class="iconbtn" data-aksi="ubah" data-id="' + esc(d.id) + '" aria-label="Ubah catatan">' + ic('edit') + '</button></li>';
          })
          .join('');
        const haidTeks = e.haid.length
          ? e.haid.map((h) => esc(wkt(h.mulai)) + ' – ' + esc(wkt(h.selesai)) + ' (' + esc(dur(h.selesai - h.mulai)) + (h.proyeksi ? ', berjalan' : '') + ')').join('<br>')
          : e.nifas.length
          ? e.nifas.map((h) => 'Nifas ' + esc(wkt(h.mulai)) + ' – ' + esc(wkt(h.selesai)) + ' (' + esc(dur(h.selesai - h.mulai)) + ')').join('<br>')
          : 'Tidak ada haid';
        const qadha = e.qadha.length ? '<p class="small" style="margin-top:8px"><b>Qadha salat:</b> ' + e.qadha.map((q) => esc(wkt(q.mulai)) + ' – ' + esc(wkt(q.selesai))).join('; ') + '</p>' : '';
        return (
          '<article class="card ep">' +
          '<div class="ep-head"><div><div class="ep-title">' + esc(tgl(e.mulai)) + ' · ' + esc(dur(e.selesai - e.mulai)) + (e.berjalan ? ' (berjalan)' : '') + '</div><div class="row" style="margin-top:6px">' + labelEpisode(e) + '</div></div></div>' +
          stripEpisode(e) +
          '<div class="small"><span class="muted">Ditetapkan haid:</span><br><b>' + haidTeks + '</b></div>' +
          '<details><summary>' + ic('chevR') + 'Dasar penetapan</summary><ul class="dasar">' + e.dasar.map((x) => '<li>' + esc(x) + '</li>').join('') + e.catatan.map((x) => '<li class="muted">' + esc(x) + '</li>').join('') + '</ul>' + qadha + '</details>' +
          '<ul class="segs">' + segs + '</ul>' +
          '</article>'
        );
      })
      .join('');
    const lahir = [...data.persalinan].sort((x, y) => y.waktu - x.waktu);
    return (
      '<div class="stack">' +
      '<div class="row" style="justify-content:space-between"><h2 style="font-size:20px">Riwayat darah</h2><div class="row"><button class="btn sm" data-aksi="persalinan">' + ic('baby') + 'Persalinan</button><button class="btn primary sm" data-aksi="manual">' + ic('plus') + 'Tambah catatan</button></div></div>' +
      '<div class="row small muted"><span class="row" style="gap:6px"><span class="sw" style="background:var(--haid)"></span>Haid</span><span class="row" style="gap:6px"><span class="sw" style="background:var(--istihadhah)"></span>Istihadhah</span><span class="row" style="gap:6px"><span class="sw" style="background:var(--nifas)"></span>Nifas</span><span>· lajur atas: warna darah</span></div>' +
      (kartu || '<div class="card empty"><p class="empty-title">Belum ada catatan darah</p><p class="muted">Tekan <b>Tambah catatan</b> untuk mencatat haid yang sudah lewat, atau <b>Darah keluar</b> di halaman Hari ini.</p></div>') +
      (lahir.length
        ? '<section class="card"><div class="card-head"><h2>Persalinan</h2></div><ul class="segs">' + lahir.map((p) => '<li><span class="sw" style="background:var(--nifas)"></span><div><b>' + esc(wkt(p.waktu)) + '</b>' + (p.catatan ? '<div class="small muted">' + esc(p.catatan) + '</div>' : '') + '</div><button class="iconbtn" data-aksi="hapus-lahir" data-id="' + esc(p.id) + '" aria-label="Hapus persalinan">' + ic('trash') + '</button></li>').join('') + '</ul></section>'
        : '') +
      '</div>'
    );
  }

  function viewAdat(a) {
    const r = a.riset;
    const ad = a.adat;
    const blokStat = (judul, st, kosong) =>
      '<div class="stat"><span class="label">' + judul + '</span>' +
      (st
        ? '<div class="big-num">' + hariDes(st.rata) + '<small>hari</small></div><div class="small muted">' + (st.n > 1 ? 'Rentang ' + hariDes(st.min) + '–' + hariDes(st.max) + ' hari' : 'Baru 1 data') + '<br>Terakhir ' + esc(dur(st.terakhir)) + '</div>'
        : '<div class="big-num">–</div><div class="small muted">' + kosong + '</div>') +
      '</div>';
    const chips = [];
    chips.push('<span class="chip ' + (ad.status.kode === 'tsabit' ? 'suci' : '') + '">' + esc(ad.status.label) + '</span>');
    if (ad.polaHaid) chips.push('<span class="chip">Lama haid: ' + esc(ad.polaHaid.label) + '</span>');
    if (ad.keteraturan) chips.push('<span class="chip ' + (ad.keteraturan.kode === 'tidak' ? 'warn' : '') + '">Siklus: ' + esc(ad.keteraturan.label) + '</span>');

    const ringkas = (() => {
      const rata = r.rataDariData ? 'siklus Anda (±' + hariDes(r.rataSiklus) + ' hari)' : 'siklus umum ±30 hari';
      return 'Dengan ' + rata + ': adat menurut madzhab Syafi\'i sudah tetap setelah <b>±' + r.mingguSyafii + ' minggu</b> (1 siklus). Untuk benar-benar mengenal kebiasaan, amati minimal <b>3 siklus ≈ ' + r.mingguMinimal + ' minggu</b>, idealnya <b>6 siklus ≈ ' + r.mingguIdeal + ' minggu</b>.';
    })();

    const fiq = ad.fiqih;
    const kartuFiqih = fiq
      ? '<section class="card"><div class="card-head"><h2>Adat yang dipakai bila darah melewati 15 hari</h2></div>' +
        '<p>Haid dihitung <b>' + esc(dur(fiq.Ha)) + '</b>' + (fiq.Sa ? ', lalu suci <b>' + esc(dur(fiq.Sa)) + '</b>, berulang selama darah keluar' : '') + '.</p>' +
        '<p class="small muted" style="margin-top:6px">Dasar: ' + esc(fiq.sumberHa) + '. Dalam madzhab Syafi\'i, adat mengikuti siklus terakhir sebelum istihadhah, kecuali adat berputar teratur yang sudah terulang. Jika darahnya bisa dibedakan kuat dan lemahnya (tamyiz), tamyiz didahulukan.</p></section>'
      : '';

    const siklus = a.siklus.filter((s) => !s.terlewat);
    let chart = '';
    if (siklus.length) {
      const maks = Math.max(35 * HARI, ...siklus.map((s) => s.panjang));
      const rows = siklus
        .map((s, k) => {
          const wh = ((s.lamaHaid / maks) * 100).toFixed(2);
          const ws = ((s.lamaSuci / maks) * 100).toFixed(2);
          return (
            '<div class="cyc-row"><div class="lbl"><b>Siklus ' + (k + 1) + '</b>' + esc(tgl(s.mulai)) + '</div><div>' +
            '<div class="cyc-bar" role="img" aria-label="Haid ' + esc(dur(s.lamaHaid)) + ', suci ' + esc(dur(s.lamaSuci)) + '"><span class="h' + (s.sumber === 'tamyiz' ? ' tamyiz' : '') + '" style="width:' + wh + '%"></span><span class="s" style="width:' + ws + '%"></span></div>' +
            '<div class="cyc-num">Haid ' + esc(dur(s.lamaHaid)) + ' · suci ' + esc(dur(s.lamaSuci)) + ' · <b style="color:var(--ink)">' + hariDes(s.panjang) + ' hari</b>' + (s.sumber === 'tamyiz' ? ' · haid menurut tamyiz' : '') + '</div></div></div>'
          );
        })
        .join('');
      const ax = [0, 10, 20, 30].filter((d) => d * HARI <= maks);
      chart =
        '<section class="card"><div class="card-head"><h2>Siklus demi siklus</h2><span class="chip">skala hari</span></div><div class="cyc">' + rows + '</div>' +
        '<div class="cyc-axis" style="margin-top:6px;position:relative;height:14px">' + ax.map((d) => '<span style="position:absolute;left:' + ((d * HARI) / maks) * 100 + '%">' + d + '</span>').join('') + '</div>' +
        '<div class="legend-row"><span><i style="background:var(--haid)"></i>Haid</span><span><i style="background:var(--suci-soft);box-shadow:inset 0 0 0 1px var(--suci)"></i>Suci</span></div></section>';
    }

    let prog = '';
    for (let k = 0; k < 6; k++) prog += '<i class="' + (k < r.siklusLengkap ? 'on' : '') + '"></i>';

    return (
      '<div class="stack">' +
      '<section class="card"><div class="card-head" style="justify-content:space-between"><h2>Masa pengamatan</h2><span class="small muted">' + (r.mulai ? 'Sejak ' + esc(tgl(r.mulai)) + ' · minggu ke-' + r.mingguKe : 'Belum ada haid tercatat') + '</span></div>' +
      '<div class="row" style="align-items:baseline;gap:8px"><span class="big-num">' + r.siklusLengkap + '<small>dari 6 siklus</small></span><span class="small muted">' + r.haidLengkap + ' haid lengkap tercatat</span></div>' +
      '<div class="prog">' + prog + '</div>' +
      '<p class="small" style="margin:8px 0 4px">' + ringkas + '</p>' +
      htmlTahap(r) +
      '</section>' +
      '<section class="card"><div class="card-head"><h2>Kesimpulan kebiasaan</h2></div>' +
      '<div class="stats">' + blokStat('Lama haid', ad.haid, 'Menunggu haid pertama selesai') + blokStat('Lama suci', ad.suci, 'Menunggu haid kedua') + blokStat('Panjang siklus', ad.siklus, 'Menunggu haid kedua') + '</div>' +
      '<div class="row" style="margin-top:12px">' + chips.join('') + '</div>' +
      '</section>' +
      kartuFiqih +
      chart +
      a.peringatan.map((p) => '<div class="note">' + ic('alert') + '<span>' + esc(p) + '</span></div>').join('') +
      '</div>'
    );
  }

  function statusHari(a, d0, d1, segAll) {
    const ov = (p) => p.selesai > d0 && p.mulai < d1;
    if (a.nifas.some(ov)) return 'nifas';
    const h = a.haid.filter(ov);
    if (h.some((x) => x.sumber !== 'ingatan' && !(x.proyeksi && d0 > a.now))) return 'haid';
    if (h.some((x) => x.proyeksi)) return 'prediksi';
    if (segAll.some(ov)) return 'istihadhah';
    if (h.length) return 'ingatan';
    const p = a.prediksi;
    if (p && d1 > a.now && p.mulai < d1 && p.selesai > d0) return 'prediksi';
    return '';
  }

  function viewKalender(a) {
    const now = new Date(a.now);
    if (!calBulan) calBulan = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const bln = new Date(calBulan);
    const y = bln.getFullYear();
    const m = bln.getMonth();
    const first = new Date(y, m, 1);
    const offset = (first.getDay() + 6) % 7; // Senin di kolom pertama
    const start = new Date(y, m, 1 - offset);
    const segAll = a.episode.flatMap((e) => e.segmen);
    const today = awalHari(a.now);
    let cells = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => '<div class="dow">' + d + '</div>').join('');
    for (let k = 0; k < 42; k++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + k);
      const d0 = d.getTime();
      const d1 = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
      const st = statusHari(a, d0, d1, segAll);
      const cls = [st, d.getMonth() !== m ? 'out' : '', d0 === today ? 'today' : '', d0 === calPilih ? 'sel' : ''].filter(Boolean).join(' ');
      cells += '<button class="' + cls + '" data-aksi="pilih-hari" data-t="' + d0 + '" aria-label="' + esc(F.hariTgl.format(d0)) + (st ? ', ' + st : '') + '">' + d.getDate() + '</button>';
      if (k === 34 && new Date(start.getFullYear(), start.getMonth(), start.getDate() + 35).getMonth() !== m) break;
    }
    let detail = '';
    if (calPilih != null) {
      const d0 = calPilih;
      const d1 = d0 + HARI;
      const st = statusHari(a, d0, d1, segAll);
      const segs = data.darah.filter((g) => (g.selesai == null ? a.now : g.selesai) > d0 && g.mulai < d1);
      const label = { haid: 'Haid', istihadhah: 'Ada darah, bukan haid (istihadhah)', nifas: 'Nifas', prediksi: 'Perkiraan haid', ingatan: 'Haid dari ingatan', '': 'Suci' }[st];
      detail =
        '<section class="card"><div class="card-head"><h2>' + esc(F.hariTgl.format(d0)) + '</h2><span class="chip ' + (st === 'prediksi' || st === 'ingatan' ? 'haid' : st || 'suci') + '">' + esc(label) + '</span></div>' +
        (segs.length ? '<ul class="segs">' + segs.map((g) => '<li><span class="sw ' + g.warna + '"></span><div><b>' + esc(E.labelDarah(g)) + '</b><div class="small muted">' + esc(wkt(g.mulai)) + ' – ' + (g.selesai == null ? 'masih keluar' : esc(wkt(g.selesai))) + '</div></div><button class="iconbtn" data-aksi="ubah" data-id="' + esc(g.id) + '" aria-label="Ubah">' + ic('edit') + '</button></li>').join('') + '</ul>' : '<p class="muted small">Tidak ada darah tercatat pada hari ini.</p>') +
        '</section>';
    }
    return (
      '<div class="stack"><section class="card cal-wrap">' +
      '<div class="cal-head"><button class="iconbtn" data-aksi="bulan" data-d="-1" aria-label="Bulan sebelumnya">' + ic('chevL') + '</button><h2>' + esc(F.bulan.format(calBulan)) + '</h2>' +
      '<button class="btn ghost sm" data-aksi="bulan" data-d="0">Hari ini</button><button class="iconbtn" data-aksi="bulan" data-d="1" aria-label="Bulan berikutnya">' + ic('chevR') + '</button></div>' +
      '<div class="cal">' + cells + '</div>' +
      '<div class="legend-row"><span><i style="background:var(--haid)"></i>Haid</span><span><i style="background:var(--istihadhah-soft);box-shadow:inset 0 0 0 1.5px var(--istihadhah)"></i>Istihadhah</span><span><i style="background:var(--nifas)"></i>Nifas</span><span><i style="border:2px dashed var(--haid);border-radius:50%"></i>Perkiraan</span></div>' +
      '</section>' + detail + '</div>'
    );
  }

  function viewPanduan() {
    const sw = E.WARNA.slice().reverse().map((w) => '<div><span class="sw ' + w + '"></span>' + esc(E.LABEL_WARNA[w]) + '</div>').join('');
    return (
      '<div class="stack">' +
      '<section class="card prose"><h2>Batas waktu dalam fiqih Syafi\'i</h2>' +
      '<div class="tbl-wrap"><table><thead><tr><th></th><th>Paling sedikit</th><th>Umumnya</th><th>Paling lama</th></tr></thead><tbody>' +
      '<tr><td><b>Haid</b> <span class="ar" lang="ar">حيض</span></td><td>24 jam (sehari semalam)</td><td>6–7 hari</td><td>15 hari 15 malam</td></tr>' +
      '<tr><td><b>Suci</b> di antara dua haid <span class="ar" lang="ar">طهر</span></td><td>15 hari</td><td>23–24 hari</td><td>Tidak terbatas</td></tr>' +
      '<tr><td><b>Nifas</b> <span class="ar" lang="ar">نفاس</span></td><td>Sekejap</td><td>40 hari</td><td>60 hari</td></tr>' +
      '</tbody></table></div>' +
      '<p class="small muted">Usia paling muda untuk haid sekitar 9 tahun hijriah. Darah kurang dari 24 jam, darah setelah 15 hari, dan darah yang keluar sebelum suci genap 15 hari bukan haid.</p></section>' +

      '<section class="card prose"><h2>Kenapa perlu diamati beberapa minggu?</h2>' +
      '<p>Adat adalah kebiasaan lama haid dan lama suci. Gunanya baru terasa saat darah keluar melebihi 15 hari (istihadhah): haid lalu dikembalikan pada adat. Karena itu adat harus diketahui dengan pasti.</p>' +
      '<ul><li><b>Syafi\'i:</b> adat sudah tetap dengan <b>sekali</b> kejadian. Setelah 1 siklus lengkap (haid, suci, lalu haid berikutnya) adat sudah bisa dipakai. Biasanya ±4–5 minggu.</li>' +
      '<li><b>Hanafi:</b> adat tetap setelah <b>2 kali</b> sama.</li>' +
      '<li><b>Hanbali:</b> adat tetap setelah <b>3 kali</b> berturut-turut sama.</li></ul>' +
      '<p>Aplikasi ini memakai madzhab Syafi\'i untuk hukum, tetapi tetap menyarankan pengamatan <b>minimal 3 siklus (±13 minggu)</b> agar kebiasaan benar-benar terlihat, dan <b>6 siklus (±26 minggu)</b> agar adat yang berputar (misalnya 3–5–7 hari) bisa dipastikan karena harus terulang dua kali.</p>' +
      '<p class="small muted">Catatan rinci juga mencegah keadaan <i>mutahayyirah</i> (lupa adat), yang hukumnya paling berat.</p></section>' +

      '<section class="card prose"><h2>Darah kuat dan darah lemah</h2>' +
      '<div class="swatches">' + sw + '</div><div class="arrow-lbl"><span>← lebih kuat</span><span>lebih lemah →</span></div>' +
      '<p>Selain warna, darah <b>kental</b> lebih kuat dari yang encer, dan darah <b>berbau</b> lebih kuat dari yang tidak berbau. Darah dengan lebih banyak sifat kuat dianggap lebih kuat; jika sama, yang keluar lebih dulu dianggap kuat.</p>' +
      '<p>Pembedaan ini (<i>tamyiz</i>) dipakai jika darah melebihi 15 hari. Syaratnya: darah kuat tidak kurang dari 24 jam, tidak lebih dari 15 hari, dan darah lemah sesudahnya tidak kurang dari 15 hari bila terus bersambung.</p></section>' +

      '<section class="card prose"><h2>Jenis mustahadhah yang dihitung sistem</h2><ol>' +
      '<li><b>Mubtada\'ah mumayyizah</b> — baru pertama haid, bisa membedakan darah: haidnya darah kuat.</li>' +
      '<li><b>Mubtada\'ah ghairu mumayyizah</b> — baru pertama haid, tidak bisa membedakan: haid 24 jam, suci 29 hari.</li>' +
      '<li><b>Mu\'tadah mumayyizah</b> — punya adat dan bisa membedakan: haidnya darah kuat (tamyiz didahulukan dari adat).</li>' +
      '<li><b>Mu\'tadah ghairu mumayyizah</b> yang ingat adatnya — haid dan suci dikembalikan pada adat terakhir.</li>' +
      '</ol><p class="small muted">Tiga jenis lain (lupa kadar, lupa waktu, atau lupa keduanya) tidak terjadi selama catatan lengkap. Kasus rumit seperti darah terputus-putus yang melewati 15 hari, atau nifas lebih dari 60 hari, diberi tanda <b>Perlu konsultasi</b>.</p></section>' +

      '<section class="card prose"><h2>Cara mencatat yang baik</h2><ul>' +
      '<li>Tekan <b>Darah keluar</b> begitu melihat darah atau flek, walau sedikit. Pilih warnanya.</li>' +
      '<li>Jika warna atau kekentalan berubah, tekan <b>Warna/sifat berubah</b> agar tamyiz bisa dihitung.</li>' +
      '<li>Tekan <b>Darah berhenti</b> saat sudah bersih (kapas putih bersih). Jam sangat penting untuk batas 24 jam dan 15 hari.</li>' +
      '<li>Lupa mencatat? Gunakan <b>Catat yang lalu</b> dan isi jam perkiraan.</li></ul></section>' +

      '<div class="note info">' + ic('info') + '<span>Aplikasi ini alat bantu belajar dan mencatat, bukan pengganti fatwa. Hukumnya mengikuti pendapat yang umum dipegang dalam madzhab Syafi\'i. Untuk kasus yang ditandai <b>Perlu konsultasi</b>, atau bila ragu, tanyakan kepada ustadzah atau kiai.</span></div>' +
      '</div>'
    );
  }

  // ---------- sheet & form ----------
  function bukaSheet(html) {
    const root = $('#sheet-root');
    root.innerHTML = '<div class="overlay" data-aksi="tutup-latar"><div class="sheet" role="dialog" aria-modal="true">' + html + '</div></div>';
    const f = root.querySelector('input,select,textarea,button:not(.iconbtn)');
    if (f) setTimeout(() => f.focus(), 30);
  }
  function tutupSheet() {
    $('#sheet-root').innerHTML = '';
    konfirmasiHapus = null;
  }
  const headSheet = (judul) => '<div class="sheet-head"><h2 style="flex:1">' + esc(judul) + '</h2><button class="iconbtn" type="button" data-aksi="tutup" aria-label="Tutup">' + ic('x') + '</button></div>';

  function pilihWarna(nilai) {
    return (
      '<div class="field"><span class="flabel">Warna darah</span><div class="warna-pick" role="radiogroup">' +
      E.WARNA.slice().reverse().map((w) => '<label><input type="radio" name="warna" id="w-' + w + '" value="' + w + '"' + (w === nilai ? ' checked' : '') + '><span class="sw ' + w + '"></span>' + esc(E.LABEL_WARNA[w]) + '</label>').join('') +
      '</div></div>'
    );
  }
  function sifatLain(d) {
    return (
      '<div class="field"><span class="flabel">Sifat lain</span><div class="toggles">' +
      '<label class="tog"><input type="checkbox" id="f-kental"' + (d.kental ? ' checked' : '') + '>Kental</label>' +
      '<label class="tog"><input type="checkbox" id="f-bau"' + (d.bau ? ' checked' : '') + '>Berbau tajam</label></div></div>'
    );
  }

  function formDarah(mode, id) {
    const now = Date.now();
    const cur = berjalan();
    const d = id ? data.darah.find((x) => x.id === id) : null;
    const judul = { mulai: 'Darah keluar', manual: 'Catat darah yang lalu', ubah: 'Ubah catatan', ganti: 'Warna/sifat darah berubah' }[mode];
    const base = d || (mode === 'ganti' && cur ? { ...cur, warna: cur.warna } : { warna: 'merah', kental: false, bau: false });
    const mulaiVal = d ? d.mulai : now;
    const selesaiVal = d && d.selesai != null ? d.selesai : null;
    const pakaiSelesai = mode === 'manual' || mode === 'ubah';
    const masih = d ? d.selesai == null : mode !== 'manual';
    bukaSheet(
      '<form id="form-darah" novalidate>' +
      headSheet(judul) +
      '<div class="field"><label for="f-mulai">' + (mode === 'ganti' ? 'Waktu berubah' : 'Mulai keluar') + '</label><input type="datetime-local" id="f-mulai" value="' + keInput(mulaiVal) + '" max="' + keInput(now) + '" required>' +
      (mode === 'mulai' ? '<span class="hint">Biarkan jika baru saja melihat darah. Ubah jika sudah keluar sejak tadi.</span>' : '') + '</div>' +
      (pakaiSelesai
        ? '<div class="field"><label for="f-selesai">Berhenti</label><input type="datetime-local" id="f-selesai" value="' + (selesaiVal ? keInput(selesaiVal) : '') + '" max="' + keInput(now) + '"' + (masih ? ' disabled' : '') + '>' +
          '<label class="tog" style="justify-self:start"><input type="checkbox" id="f-masih"' + (masih ? ' checked' : '') + '>Masih keluar sampai sekarang</label></div>'
        : '') +
      pilihWarna(mode === 'ganti' ? base.warna : base.warna) +
      sifatLain(base) +
      '<div class="field"><label for="f-catatan">Catatan (opsional)</label><textarea id="f-catatan" maxlength="500" placeholder="Misalnya: hanya flek saat bangun tidur">' + esc(d ? d.catatan : '') + '</textarea></div>' +
      '<p class="err" id="f-err" role="alert"></p>' +
      '<div class="actions"><button class="btn primary big" type="submit">' + (mode === 'ubah' ? 'Simpan perubahan' : 'Simpan') + '</button>' +
      (mode === 'ubah' ? '<button class="btn danger" type="button" data-aksi="hapus-darah" data-id="' + esc(d.id) + '">' + ic('trash') + 'Hapus</button>' : '') +
      '</div></form>'
    );
    const f = $('#form-darah');
    const masihEl = $('#f-masih');
    if (masihEl) masihEl.addEventListener('change', () => { $('#f-selesai').disabled = masihEl.checked; if (!masihEl.checked && !$('#f-selesai').value) $('#f-selesai').value = keInput(Date.now()); });
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const err = (m) => { $('#f-err').textContent = m; };
      const mulai = dariInput($('#f-mulai').value);
      const warnaEl = f.querySelector('input[name="warna"]:checked');
      const nilai = { warna: warnaEl ? warnaEl.value : 'merah', kental: $('#f-kental').checked, bau: $('#f-bau').checked, catatan: $('#f-catatan').value.trim() };
      const sekarang = Date.now();
      if (!isFinite(mulai)) return err('Isi waktu mulai.');
      if (mulai > sekarang + 60000) return err('Waktu tidak boleh di masa depan.');
      let selesai = null;
      if (pakaiSelesai && !$('#f-masih').checked) {
        selesai = dariInput($('#f-selesai').value);
        if (!isFinite(selesai)) return err('Isi waktu berhenti, atau centang "masih keluar".');
        if (selesai <= mulai) return err('Waktu berhenti harus setelah waktu mulai.');
        if (selesai > sekarang + 60000) return err('Waktu berhenti tidak boleh di masa depan.');
      }
      if (mode === 'ganti') {
        if (!cur) return err('Tidak ada darah yang sedang keluar.');
        if (mulai <= cur.mulai) return err('Waktu berubah harus setelah darah mulai keluar (' + wkt(cur.mulai) + ').');
        ubah((D) => {
          const c = D.darah.find((x) => x.id === cur.id);
          c.selesai = mulai;
          D.darah.push({ id: uid(), mulai, selesai: null, ...nilai });
        }, 'Perubahan darah dicatat');
        return tutupSheet();
      }
      const lain = data.darah.filter((x) => !d || x.id !== d.id);
      const akhir = (x) => (x.selesai == null ? sekarang : x.selesai);
      const myEnd = selesai == null ? sekarang : selesai;
      const tabrak = lain.find((x) => x.mulai < myEnd && akhir(x) > mulai);
      if (tabrak) return err('Bertabrakan dengan catatan ' + wkt(tabrak.mulai) + ' – ' + (tabrak.selesai == null ? 'sekarang' : wkt(tabrak.selesai)) + '. Ubah catatan itu atau pilih waktu lain.');
      if (selesai == null && (mode === 'mulai' || mode === 'manual' || mode === 'ubah')) {
        const lainBerjalan = lain.find((x) => x.selesai == null);
        if (lainBerjalan) return err('Masih ada darah yang tercatat sedang keluar. Hentikan dulu catatan itu.');
      }
      if (mode === 'ubah') {
        ubah((D) => Object.assign(D.darah.find((x) => x.id === d.id), { mulai, selesai, ...nilai }), 'Catatan diperbarui');
      } else {
        ubah((D) => D.darah.push({ id: uid(), mulai, selesai: mode === 'mulai' ? null : selesai, ...nilai }), mode === 'mulai' ? 'Darah mulai dicatat' : 'Catatan ditambahkan');
      }
      tutupSheet();
    });
  }

  function formBerhenti() {
    const cur = berjalan();
    if (!cur) return;
    const now = Date.now();
    bukaSheet(
      '<form id="form-stop" novalidate>' + headSheet('Darah berhenti') +
      '<p class="muted small" style="margin-bottom:14px">Darah dianggap berhenti bila kapas yang dimasukkan keluar putih bersih. Keluar sejak ' + esc(wkt(cur.mulai)) + '.</p>' +
      '<div class="field"><label for="f-stop">Waktu berhenti</label><input type="datetime-local" id="f-stop" value="' + keInput(now) + '" max="' + keInput(now) + '"></div>' +
      '<p class="err" id="f-err" role="alert"></p>' +
      '<div class="actions"><button class="btn primary big" type="submit">Simpan</button></div></form>'
    );
    $('#form-stop').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const t = dariInput($('#f-stop').value);
      if (!isFinite(t)) return ($('#f-err').textContent = 'Isi waktu berhenti.');
      if (t <= cur.mulai) return ($('#f-err').textContent = 'Waktu berhenti harus setelah ' + wkt(cur.mulai) + '.');
      if (t > Date.now() + 60000) return ($('#f-err').textContent = 'Waktu tidak boleh di masa depan.');
      ubah((D) => { D.darah.find((x) => x.id === cur.id).selesai = t; }, 'Darah berhenti dicatat. Jangan lupa mandi wajib bila ini haid.');
      tutupSheet();
    });
  }

  function formPersalinan() {
    const now = Date.now();
    bukaSheet(
      '<form id="form-lahir" novalidate>' + headSheet('Catat persalinan') +
      '<p class="muted small" style="margin-bottom:14px">Darah yang keluar sebelum 15 hari setelah melahirkan dihitung nifas (paling lama 60 hari). Keguguran yang sudah berbentuk daging/janin juga termasuk.</p>' +
      '<div class="field"><label for="f-lahir">Waktu melahirkan</label><input type="datetime-local" id="f-lahir" value="' + keInput(now) + '" max="' + keInput(now) + '"></div>' +
      '<div class="field"><label for="f-lahir-cat">Catatan (opsional)</label><textarea id="f-lahir-cat" maxlength="300"></textarea></div>' +
      '<p class="err" id="f-err" role="alert"></p><div class="actions"><button class="btn primary big" type="submit">Simpan</button></div></form>'
    );
    $('#form-lahir').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const t = dariInput($('#f-lahir').value);
      if (!isFinite(t) || t > Date.now() + 60000) return ($('#f-err').textContent = 'Isi waktu yang benar (tidak di masa depan).');
      ubah((D) => D.persalinan.push({ id: uid(), waktu: t, catatan: $('#f-lahir-cat').value.trim() }), 'Persalinan dicatat');
      tutupSheet();
    });
  }

  function formAdatAwal() {
    const a = data.adatAwal || { aktif: true, haidHari: 7, suciHari: 23, mulaiTerakhir: null };
    bukaSheet(
      '<form id="form-adat" novalidate>' + headSheet('Adat dari ingatan') +
      '<p class="muted small" style="margin-bottom:14px">Jika sudah tahu kebiasaan haid sebelum memakai aplikasi ini, isi di sini. Sistem memakainya sampai catatan Anda sendiri cukup, lalu membandingkannya.</p>' +
      '<label class="tog" style="margin-bottom:14px"><input type="checkbox" id="f-aktif"' + (a.aktif ? ' checked' : '') + '>Pakai adat ini</label>' +
      '<div class="grid2"><div class="field"><label for="f-hh">Lama haid biasanya (hari)</label><input type="number" id="f-hh" min="1" max="15" step="0.5" value="' + esc(a.haidHari || '') + '"></div>' +
      '<div class="field"><label for="f-sh">Lama suci biasanya (hari)</label><input type="number" id="f-sh" min="15" max="365" step="0.5" value="' + esc(a.suciHari || '') + '"></div></div>' +
      '<div class="field"><label for="f-mt">Mulai haid terakhir</label><input type="datetime-local" id="f-mt" value="' + (a.mulaiTerakhir ? keInput(a.mulaiTerakhir) : '') + '" max="' + keInput(Date.now()) + '"></div>' +
      '<p class="err" id="f-err" role="alert"></p><div class="actions"><button class="btn primary big" type="submit">Simpan</button></div></form>'
    );
    $('#form-adat').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const aktif = $('#f-aktif').checked;
      const hh = Number($('#f-hh').value);
      const sh = Number($('#f-sh').value);
      const mt = dariInput($('#f-mt').value);
      if (aktif) {
        if (!(hh >= 1 && hh <= 15)) return ($('#f-err').textContent = 'Lama haid harus 1–15 hari.');
        if (!(sh >= 15)) return ($('#f-err').textContent = 'Lama suci paling sedikit 15 hari.');
        if (!isFinite(mt)) return ($('#f-err').textContent = 'Isi tanggal mulai haid terakhir.');
        const pertama = data.darah.reduce((m, x) => Math.min(m, x.mulai), Infinity);
        if (mt + hh * HARI > pertama) return ($('#f-err').textContent = 'Haid dari ingatan harus sebelum catatan darah pertama (' + wkt(pertama) + ').');
      }
      ubah((D) => { D.adatAwal = { aktif, haidHari: hh || 0, suciHari: sh || 0, mulaiTerakhir: isFinite(mt) ? mt : null }; }, 'Adat dari ingatan disimpan');
      tutupSheet();
    });
  }

  function sheetData() {
    const tempat = demo ? 'Mode contoh aktif: perubahan tidak disimpan.' : Store.ref ? 'Catatan disimpan di akun Anda dan hanya bisa dibaca oleh Anda, juga tersalin di perangkat ini.' : 'Catatan disimpan di perangkat ini saja. Rutin ekspor cadangan agar tidak hilang.';
    bukaSheet(
      headSheet('Data & pengaturan') +
      '<div class="stack">' +
      '<div class="note info">' + ic('info') + '<span>' + esc(tempat) + '</span></div>' +
      '<div class="row"><button class="btn" data-aksi="adat-awal">' + ic('clock') + 'Adat dari ingatan</button>' +
      (demo ? '<button class="btn primary" data-aksi="keluar-contoh">Keluar dari contoh</button>' : '<button class="btn" data-aksi="contoh">Lihat data contoh</button>') + '</div>' +
      '<div><span class="label">Cadangan</span><div class="row" style="margin-top:8px"><button class="btn" data-aksi="ekspor">' + ic('down') + 'Ekspor (.json)</button>' +
      '<label class="btn" for="f-impor">' + ic('up') + 'Impor</label><input type="file" id="f-impor" accept="application/json,.json" hidden></div><p class="err" id="f-err" role="alert"></p></div>' +
      '<div><span class="label">Hapus</span><div class="row" style="margin-top:8px"><button class="btn danger" data-aksi="hapus-semua">' + ic('trash') + (konfirmasiHapus === 'semua' ? 'Yakin? Tekan sekali lagi' : 'Hapus semua catatan') + '</button></div></div>' +
      '<p class="small muted">' + data.darah.length + ' catatan darah · ' + data.persalinan.length + ' persalinan</p>' +
      '</div>'
    );
    const imp = $('#f-impor');
    imp.addEventListener('change', () => {
      const file = imp.files && imp.files[0];
      if (!file) return;
      const rd = new FileReader();
      rd.onload = () => {
        try {
          const d = validasi(JSON.parse(String(rd.result)));
          if (!d) throw new Error('format');
          if (demo) { data = demo; demo = null; }
          ubah((D) => Object.assign(D, d), 'Data diimpor: ' + d.darah.length + ' catatan darah');
          tutupSheet();
        } catch (e) {
          $('#f-err').textContent = 'File tidak bisa dibaca. Pilih file .json hasil ekspor Catatan Udzur.';
        }
      };
      rd.readAsText(file);
    });
  }

  async function ekspor() {
    const isi = JSON.stringify({ ...(demo ? data : data), aplikasi: 'catatan-udzur' }, null, 2);
    const nama = 'catatan-udzur-' + new Date().toISOString().slice(0, 10) + '.json';
    const C = window.claude;
    if (C && typeof C.use === 'function') {
      try {
        const dl = await C.use('downloads');
        if (dl) {
          await dl.save({ filename: nama, data: isi });
          toast('Cadangan disimpan');
          return;
        }
      } catch (e) {
        if (e && e.code === 'declined') return;
      }
    }
    try {
      const url = URL.createObjectURL(new Blob([isi], { type: 'application/json' }));
      const aEl = document.createElement('a');
      aEl.href = url;
      aEl.download = nama;
      document.body.appendChild(aEl);
      aEl.click();
      aEl.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (e) {
      toast('Ekspor tidak tersedia di tampilan ini.');
    }
  }

  // ---------- toast ----------
  let toastTimer = null;
  function toast(msg) {
    const r = $('#toast-root');
    r.innerHTML = '<div class="toast" role="status">' + esc(msg) + '</div>';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (r.innerHTML = ''), 3200);
  }

  // ---------- routing & render ----------
  const tabAktif = () => {
    const h = (location.hash || '').replace('#', '');
    return TABS.some((t) => t.id === h) ? h : 'hari-ini';
  };
  const VIEWS = { 'hari-ini': viewHariIni, riwayat: viewRiwayat, adat: viewAdat, kalender: viewKalender, panduan: viewPanduan };

  function render() {
    const a = analisa();
    const tab = tabAktif();
    $('#tabs').innerHTML = TABS.map((t) => '<li><a href="#' + t.id + '"' + (t.id === tab ? ' aria-current="page"' : '') + '>' + ic(t.icon) + '<span>' + t.label + '</span></a></li>').join('');
    $('#view').innerHTML = VIEWS[tab](a);
    $('#banner').innerHTML = demo ? '<div class="banner"><div class="wrap"><span>Mode contoh: ini data rekaan 6 bulan, bukan catatan Anda. Perubahan tidak disimpan.</span><span class="spacer"></span><button type="button" data-aksi="keluar-contoh">Keluar dari contoh</button></div></div>' : '';
    setSync(syncState);
  }

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-aksi]');
    if (!el) return;
    const aksi = el.dataset.aksi;
    if (aksi === 'tutup-latar') { if (ev.target === el) tutupSheet(); return; }
    switch (aksi) {
      case 'tutup': return tutupSheet();
      case 'mulai': return formDarah('mulai');
      case 'manual': return formDarah('manual');
      case 'ganti': return formDarah('ganti');
      case 'ubah': return formDarah('ubah', el.dataset.id);
      case 'berhenti': return formBerhenti();
      case 'persalinan': return formPersalinan();
      case 'adat-awal': return formAdatAwal();
      case 'data': return sheetData();
      case 'ekspor': return ekspor();
      case 'hapus-darah':
        if (konfirmasiHapus !== el.dataset.id) {
          konfirmasiHapus = el.dataset.id;
          el.innerHTML = ic('trash') + 'Yakin hapus?';
          return;
        }
        ubah((D) => { D.darah = D.darah.filter((x) => x.id !== el.dataset.id); }, 'Catatan dihapus');
        return tutupSheet();
      case 'hapus-lahir':
        if (konfirmasiHapus !== 'l' + el.dataset.id) {
          konfirmasiHapus = 'l' + el.dataset.id;
          toast('Tekan sekali lagi untuk menghapus persalinan');
          return;
        }
        konfirmasiHapus = null;
        return ubah((D) => { D.persalinan = D.persalinan.filter((x) => x.id !== el.dataset.id); }, 'Persalinan dihapus');
      case 'hapus-semua':
        if (konfirmasiHapus !== 'semua') { konfirmasiHapus = 'semua'; return sheetData(); }
        if (demo) { demo = null; }
        ubah((D) => Object.assign(D, KOSONG()), 'Semua catatan dihapus');
        return tutupSheet();
      case 'contoh':
        if (!demo) { demo = data; data = buatContoh(); }
        tutupSheet();
        location.hash = '#hari-ini';
        render();
        return toast('Menampilkan data contoh');
      case 'keluar-contoh':
        if (demo) { data = demo; demo = null; }
        tutupSheet();
        render();
        return toast('Kembali ke catatan Anda');
      case 'bulan': {
        const d = Number(el.dataset.d);
        const b = new Date(calBulan || Date.now());
        calBulan = d === 0 ? new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime() : new Date(b.getFullYear(), b.getMonth() + d, 1).getTime();
        return render();
      }
      case 'pilih-hari':
        calPilih = Number(el.dataset.t);
        return render();
    }
  });
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && $('#sheet-root').innerHTML) tutupSheet(); });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  window.addEventListener('storage', (ev) => { if (ev.key === KUNCI && !demo) { const d = Store.muat(); if (d) { data = d; render(); } } });
  setInterval(() => { if (!$('#sheet-root').innerHTML) render(); }, 60000);

  render();
  hubungkanAkun();
})();
