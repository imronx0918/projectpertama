# Catatan Udzur

Pencatat haid yang menentukan **haid, suci, istihadhah, dan nifas** menurut fiqih Syafi'i, lalu
menyimpulkan **adat (kebiasaan)** dari beberapa siklus pengamatan.

- `engine.js` — mesin fiqih murni (tanpa dependensi, jalan di browser & Node).
- `app.js` + `index.html` — aplikasi web. Buka `index.html` langsung di browser; data tersimpan di perangkat (localStorage), bisa ekspor/impor `.json`.
- `engine.test.js` — skenario uji: `node --test udzur/engine.test.js`

## Yang dihitung
| Aturan | Nilai |
|---|---|
| Haid | min 24 jam, maks 15 hari; darah + naqa' dalam 15 hari = haid (qaul as-sahb) |
| Suci antara dua haid | min 15 hari; darah sebelum itu istihadhah, sisanya bisa haid (imkan) |
| Darah > 15 hari | mustahadhah: mubtada'ah/mu'tadah × mumayyizah/ghairu mumayyizah |
| Tamyiz | darah kuat ≥ 24 jam & ≤ 15 hari, darah lemah ≥ 15 hari bila bersambung; aturan tiga tingkat darah |
| Adat | Syafi'i: tetap dengan 1 kali; dipakai adat siklus terakhir, atau pola berputar bila sudah terulang 2 kali |
| Nifas | darah mulai < 15 hari setelah melahirkan, maks 60 hari dari melahirkan |

## Masa pengamatan
1 siklus (±5 minggu) → adat tetap menurut Syafi'i · 2 siklus → standar Hanafi ·
**3 siklus (±13 minggu) → target minimal** (standar Hanbali) · **6 siklus (±26 minggu) → target ideal**
(pola berputar terbukti terulang). Perkiraan minggu menyesuaikan panjang siklus pengguna.

Kasus rumit (darah terputus-putus melewati 15 hari, nifas > 60 hari, tamyiz tidak jelas) diberi tanda
**Perlu konsultasi**. Aplikasi ini alat bantu, bukan pengganti fatwa ustadzah/kiai.
