#!/usr/bin/env bash
# Backup harian "Kita": database (snapshot konsisten, aman walau server sedang jalan) + semua foto.
# Pemakaian:  sudo ./scripts/backup.sh [/folder/tujuan]     (default: ~/kita-backup milik pemilik folder)
set -euo pipefail
cd "$(dirname "$0")/.."

OWNER=$(stat -c %U .)
DEST="${1:-$(getent passwd "$OWNER" | cut -d: -f6)/kita-backup}"
KEEP_DAYS="${KEEP_DAYS:-30}"
STAMP=$(date +%F_%H%M)
mkdir -p "$DEST/db" "$DEST/uploads"

# 1) Snapshot SQLite lewat backup API → konsisten walau ada chat yang sedang masuk
docker compose exec -T kita node -e "
  const db = require('better-sqlite3')('/app/data/kita.db', { readonly: true });
  db.backup('/app/data/.snapshot.db').then(() => { db.close(); console.log('snapshot ok'); })
    .catch((e) => { console.error(e); process.exit(1); });"
docker compose cp kita:/app/data/.snapshot.db "$DEST/db/kita-$STAMP.db"
docker compose exec -T kita rm -f /app/data/.snapshot.db
gzip -f "$DEST/db/kita-$STAMP.db"

# 2) Foto: disalin bertambah (foto tidak pernah berubah, jadi cukup mirror)
docker compose cp kita:/app/data/uploads/. "$DEST/uploads/"

# 3) Buang snapshot database yang lebih tua dari KEEP_DAYS hari (foto tidak dihapus)
find "$DEST/db" -name 'kita-*.db.gz' -mtime +"$KEEP_DAYS" -delete

chown -R "$OWNER:$OWNER" "$DEST"
echo "✅ Backup selesai → $DEST  (db: $(ls "$DEST/db" | wc -l) snapshot, foto: $(ls "$DEST/uploads" | wc -l) file)"
