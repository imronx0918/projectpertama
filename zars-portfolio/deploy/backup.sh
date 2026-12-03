#!/usr/bin/env bash
# Cadangan harian zars.my.id: database (snapshot konsisten walau situs jalan) + gambar unggahan + berkas privat (produk & brief).
# Pemakaian: deploy/backup.sh [/folder/tujuan]   (default: ~/zars-backup). Dijalankan cron pengguna, tanpa sudo.
set -euo pipefail
cd "$(dirname "$0")/.."

DEST="${1:-$HOME/zars-backup}"
KEEP_DAYS="${KEEP_DAYS:-14}"
STAMP=$(date +%F_%H%M)
mkdir -p "$DEST/db" "$DEST/uploads" "$DEST/storage"
chmod 700 "$DEST"

# 1) Snapshot SQLite lewat backup API → konsisten walau ada pesanan yang sedang masuk
sqlite3 prisma/zars.db ".backup '$DEST/db/zars-$STAMP.db'"
[ "$(sqlite3 "$DEST/db/zars-$STAMP.db" 'pragma integrity_check;')" = "ok" ] || { echo "❌ snapshot rusak" >&2; exit 1; }
gzip -f "$DEST/db/zars-$STAMP.db"

# 2) Berkas: disalin bertambah (berkas yang dihapus di situs tetap tersimpan di cadangan)
rsync -a public/uploads/ "$DEST/uploads/"
[ -d storage ] && rsync -a storage/ "$DEST/storage/"

# 3) Buang snapshot database yang lebih tua dari KEEP_DAYS hari (berkas tidak dihapus)
find "$DEST/db" -name 'zars-*.db.gz' -mtime +"$KEEP_DAYS" -delete

echo "$(date '+%F %T') ✅ cadangan selesai → $DEST (db: $(ls "$DEST/db" | wc -l) snapshot)"
