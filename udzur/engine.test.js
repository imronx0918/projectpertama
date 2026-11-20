// Jalankan: node --test udzur/
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');

const { HARI, JAM } = E;
const T0 = Date.UTC(2026, 0, 1, 6, 0);
const t = (hari, jam = 0) => T0 + hari * HARI + jam * JAM;
let n = 0;
const seg = (mulaiHari, selesaiHari, warna = 'merah', ex = {}) => ({
  id: 's' + ++n,
  mulai: t(mulaiHari),
  selesai: selesaiHari == null ? null : t(selesaiHari),
  warna,
  ...ex,
});
const run = (darah, nowHari, extra = {}) => E.analisis({ darah, ...extra }, t(nowHari));
const lama = (p) => (p.selesai - p.mulai) / HARI;

test('haid normal 6 hari', () => {
  const r = run([seg(0, 6)], 40);
  assert.equal(r.episode.length, 1);
  assert.equal(r.episode[0].jenis, 'haid');
  assert.equal(lama(r.haid[0]), 6);
  assert.equal(r.status.kode, 'suci');
});

test('darah kurang dari 24 jam bukan haid dan wajib qadha', () => {
  const r = E.analisis({ darah: [{ id: 'a', mulai: t(0), selesai: t(0, 10), warna: 'merah' }] }, t(30));
  assert.equal(r.episode[0].jenis, 'fasad');
  assert.equal(r.haid.length, 0);
  assert.equal(r.qadha.length, 1);
});

test("darah terputus dalam 15 hari: naqa' ikut haid (as-sahb)", () => {
  const r = run([seg(0, 2), seg(5, 7)], 40);
  assert.equal(r.episode[0].jenis, 'haid');
  assert.equal(lama(r.haid[0]), 7);
});

test('darah baru keluar 10 jam: status menunggu 24 jam', () => {
  const r = E.analisis({ darah: [{ id: 'a', mulai: t(0), selesai: null, warna: 'merah' }] }, t(0, 10));
  assert.equal(r.status.kode, 'menunggu');
});

test('darah berhenti hari ke-6, masih dalam 15 hari: status naqa', () => {
  const r = run([seg(0, 6)], 8);
  assert.equal(r.status.kode, 'naqa');
  assert.equal(r.episode[0].sementara, true);
});

test('tiga siklus sama: adat tsabit, muttafiqah, prediksi 30 hari', () => {
  const r = run([seg(0, 6), seg(30, 36), seg(60, 66)], 70);
  assert.equal(r.siklus.length, 2);
  assert.equal(r.adat.status.kode, 'tsabit');
  assert.equal(r.adat.polaHaid.kode, 'muttafiqah');
  assert.equal(r.adat.keteraturan.kode, 'sangat');
  assert.equal((r.prediksi.mulai - t(60)) / HARI, 30);
  assert.equal(r.riset.siklusLengkap, 2);
  assert.equal(r.riset.tahap.find((x) => x.kode === 'hanafi').tercapai, true);
  assert.equal(r.riset.tahap.find((x) => x.kode === 'hanbali').tercapai, false);
});

test("mu'tadah ghairu mumayyizah: haid dikembalikan ke adat 5 hari / suci 25 hari", () => {
  const r = run([seg(0, 5), seg(30, 70)], 80);
  const ep = r.episode[1];
  assert.equal(ep.jenis, 'istihadhah');
  assert.equal(ep.kategori, 'mutadah-ghairu-mumayyizah');
  assert.deepEqual(ep.haid.map((h) => [(h.mulai - T0) / HARI, (h.selesai - T0) / HARI]), [
    [30, 35],
    [60, 65],
  ]);
  // qadha: istihadhah di hari 35–45 (dalam 15 hari pertama)
  assert.equal(ep.qadha.length, 1);
  assert.equal((ep.qadha[0].mulai - T0) / HARI, 35);
  assert.equal((ep.qadha[0].selesai - T0) / HARI, 45);
});

test("mubtada'ah ghairu mumayyizah: haid 24 jam, suci 29 hari", () => {
  const r = run([seg(0, 40)], 45);
  const ep = r.episode[0];
  assert.equal(ep.kategori, 'mubtadaah-ghairu-mumayyizah');
  assert.deepEqual(ep.haid.map((h) => [(h.mulai - T0) / HARI, (h.selesai - T0) / HARI]), [
    [0, 1],
    [30, 31],
  ]);
});

test("mubtada'ah mumayyizah: hitam 5 hari lalu kuning 20 hari", () => {
  const r = run([seg(0, 5, 'hitam'), seg(5, 25, 'kuning')], 30);
  const ep = r.episode[0];
  assert.equal(ep.kategori, 'mubtadaah-mumayyizah');
  assert.equal(ep.haid.length, 1);
  assert.equal(lama(ep.haid[0]), 5);
});

test("mu'tadah mumayyizah: tamyiz didahulukan atas adat", () => {
  const r = run([seg(0, 7), seg(30, 34, 'hitam'), seg(34, 54, 'merah')], 60);
  const ep = r.episode[1];
  assert.equal(ep.kategori, 'mutadah-mumayyizah');
  assert.equal(lama(ep.haid[0]), 4);
});

test('tamyiz gagal (darah kuat < 24 jam): kembali ke hukum mubtada\'ah', () => {
  const r = E.analisis(
    {
      darah: [
        { id: 'a', mulai: t(0), selesai: t(0, 10), warna: 'hitam' },
        { id: 'b', mulai: t(0, 10), selesai: t(20), warna: 'merah' },
      ],
    },
    t(25)
  );
  assert.equal(r.episode[0].kategori, 'mubtadaah-ghairu-mumayyizah');
  assert.equal(lama(r.episode[0].haid[0]), 1);
});

test('darah lemah berhenti sebelum 15 hari: syarat 15 hari lemah tidak berlaku', () => {
  const r = run([seg(0, 5, 'hitam'), seg(5, 17, 'merah')], 40);
  assert.equal(r.episode[0].kategori, 'mubtadaah-mumayyizah');
  assert.equal(lama(r.episode[0].haid[0]), 5);
});

test('aturan tiga tingkat: hitam 3 + merah 3 + kuning 20 → haid 6 hari', () => {
  const r = run([seg(0, 3, 'hitam'), seg(3, 6, 'merah'), seg(6, 26, 'kuning')], 30);
  assert.equal(lama(r.episode[0].haid[0]), 6);
});

test('darah sebelum suci genap 15 hari: istihadhah, haid pertama tetap utuh', () => {
  const r = run([seg(0, 6), seg(16, 17)], 40);
  assert.equal(r.episode[0].jenis, 'haid');
  assert.equal(lama(r.haid[0]), 6);
  assert.equal(r.episode[1].jenis, 'istihadhah-suci');
  assert.equal(r.haid.length, 1);
});

test('darah yang berlanjut melewati suci 15 hari: bagian setelahnya bisa haid (imkan)', () => {
  const r = run([seg(0, 6), seg(16, 26)], 40);
  assert.equal(r.episode[1].jenis, 'istihadhah-suci');
  assert.equal(r.episode[2].jenis, 'haid');
  assert.equal((r.haid[1].mulai - T0) / HARI, 21);
  assert.equal((r.haid[1].selesai - T0) / HARI, 26);
});

test('darah kembali di dalam 15 hari lalu melewati 15 hari: mustahadhah + saran konsultasi', () => {
  const r = run([seg(0, 6), seg(13, 25)], 40);
  assert.equal(r.episode[0].jenis, 'istihadhah');
  assert.equal(r.episode[0].konsultasi, true);
});

test('nifas normal 40 hari lalu haid', () => {
  const r = E.analisis({ darah: [seg(0.5, 40), seg(90, 96)], persalinan: [{ id: 'p', waktu: t(0) }] }, t(100));
  assert.equal(r.episode[0].jenis, 'nifas');
  assert.equal(r.nifas.length, 1);
  assert.equal(r.episode[1].jenis, 'haid');
});

test('nifas melewati 60 hari: perlu konsultasi', () => {
  const r = E.analisis({ darah: [seg(0, 70)], persalinan: [{ id: 'p', waktu: t(0) }] }, t(80));
  assert.equal(r.episode[0].jenis, 'nifas');
  assert.equal(r.episode[0].konsultasi, true);
});

test('pola berputar 3–5–7 terdeteksi setelah terulang dua kali', () => {
  const lamaHaid = [3, 5, 7, 3, 5, 7];
  const darah = lamaHaid.map((l, k) => seg(k * 30, k * 30 + l));
  const r = run(darah, 200);
  assert.equal(r.adat.polaHaid.kode, 'muntazhimah');
  assert.deepEqual(r.adat.polaHaid.pola.urutanHari, [3, 5, 7]);
});

test('istihadhah berjalan: status mengikuti jatah haid adat', () => {
  const darah = [seg(0, 5), seg(30, null)];
  const r1 = run(darah, 33); // hari ke-4 darah → masih dalam adat 5 hari, tetapi belum lewat 15 hari
  assert.equal(r1.status.kode, 'haid');
  const r2 = run(darah, 50); // lewat 15 hari → istihadhah
  assert.equal(r2.status.kode, 'istihadhah');
  const r3 = run(darah, 61); // masuk jatah haid putaran kedua
  assert.equal(r3.status.kode, 'haid');
});

test('adat dari ingatan dipakai sebelum ada catatan', () => {
  const r = E.analisis(
    { darah: [seg(40, null)], adatAwal: { aktif: true, haidHari: 6, suciHari: 24, mulaiTerakhir: t(10) } },
    t(60)
  );
  assert.equal(r.episode[0].kategori, 'mutadah-ghairu-mumayyizah');
  assert.equal(lama(r.episode[0].haid[0]), 6);
});

test('darah berhenti sebelum 24 jam: status menjelaskan bukan haid', () => {
  const r = E.analisis({ darah: [{ id: 'a', mulai: t(0), selesai: t(0, 5), warna: 'merah' }] }, t(1));
  assert.equal(r.episode[0].jenis, 'fasad');
  assert.equal(r.status.judul, 'Darah berhenti sebelum 24 jam');
});
