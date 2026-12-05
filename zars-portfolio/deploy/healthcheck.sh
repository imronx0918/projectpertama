#!/usr/bin/env bash
# Cek kesehatan zars.my.id tiap 5 menit: aplikasi lokal (:3000) & situs publik (lewat Cloudflare).
# Telegram hanya saat status BERUBAH (mati / pulih), jadi tidak membanjiri.  Cron: */5 * * * *
set -uo pipefail
APP=${APP:-$HOME/apps/zars.my.id}
URL=${URL:-https://zars.my.id/}
LOCAL=${LOCAL:-http://127.0.0.1:3000/}
STATE=${STATE:-$APP/logs/health.state}
. "$(dirname "$0")/lib-telegram.sh"

code() { curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1"; }
check() {
  local l p
  l=$(code "$LOCAL")
  [ "$l" = 200 ] || { echo "aplikasi lokal ($LOCAL) membalas ${l/000/tidak menjawab} (cek: pm2 status zars-portfolio)"; return; }
  p=$(code "$URL")
  [ "$p" = 200 ] || p=$(sleep 20; code "$URL") # sekali coba ulang: gangguan sesaat tunnel
  [ "$p" = 200 ] || { echo "situs publik membalas ${p/000/tidak menjawab}, aplikasi lokal normal (cek: cloudflared)"; return; }
}

problem=$(check)
prev=$(cat "$STATE" 2>/dev/null || echo ok)
if [ -n "$problem" ]; then
  [ "$prev" = ok ] && tg "🔴 zars.my.id bermasalah: $problem"
  echo "$problem" > "$STATE"
  echo "$(date '+%F %T') $problem"
else
  [ "$prev" != ok ] && tg "🟢 zars.my.id pulih kembali."
  echo ok > "$STATE"
fi
