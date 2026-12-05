#!/usr/bin/env bash
# Cadangan harian zars.my.id: database (sqlite .backup = aman saat aplikasi jalan) + public/uploads + storage.
# Simpan KEEP_DAYS hari terakhir di $DEST; Telegram bila gagal.  Cron: 30 2 * * *
set -uo pipefail
APP=${APP:-$HOME/apps/zars.my.id}
DEST=${DEST:-$HOME/apps/backup/harian}
KEEP_DAYS=${KEEP_DAYS:-14}
. "$(dirname "$0")/lib-telegram.sh"

stamp=$(date +%Y%m%d-%H%M)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
fail() { echo "$(date '+%F %T') GAGAL: $1" >&2; tg "⚠️ Cadangan zars.my.id GAGAL: $1"; exit 1; }

mkdir -p "$DEST" || fail "tidak bisa membuat $DEST"
[ -s "$APP/prisma/zars.db" ] || fail "database $APP/prisma/zars.db tidak ada/kosong" # sqlite3 diam-diam membuat DB baru bila file hilang
sqlite3 -readonly "$APP/prisma/zars.db" ".backup '$tmp/zars.db'" || fail "sqlite .backup"
[ "$(sqlite3 "$tmp/zars.db" 'pragma integrity_check;')" = "ok" ] || fail "integrity_check salinan DB"
sqlite3 "$tmp/zars.db" 'select count(*) from Product;' >/dev/null 2>&1 || fail "salinan DB tanpa tabel Product"
tar -czf "$DEST/zars-$stamp.tar.gz" -C "$tmp" zars.db -C "$APP" public/uploads storage || fail "tar"
chmod 600 "$DEST/zars-$stamp.tar.gz"
find "$DEST" -name 'zars-*.tar.gz' -mtime +"$KEEP_DAYS" -delete
echo "$(date '+%F %T') ok $DEST/zars-$stamp.tar.gz $(du -h "$DEST/zars-$stamp.tar.gz" | cut -f1)"
