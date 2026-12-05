# Dipakai backup.sh & healthcheck.sh: kirim pesan Telegram memakai TELEGRAM_* dari .env aplikasi (diam bila kosong).
tg() {
  local env="$APP/.env" token chat
  token=$(sed -n 's/^TELEGRAM_BOT_TOKEN="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$env" 2>/dev/null)
  chat=$(sed -n 's/^TELEGRAM_CHAT_ID="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' "$env" 2>/dev/null)
  [ -n "$token" ] && [ -n "$chat" ] || return 0
  curl -fsS --max-time 15 "https://api.telegram.org/bot${token}/sendMessage" --data-urlencode "chat_id=$chat" --data-urlencode "text=$1" >/dev/null || true
}
