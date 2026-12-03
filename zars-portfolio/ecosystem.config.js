/**
 * PM2 — zars.my.id (Next.js production)
 *
 *   npm ci && npx prisma migrate deploy && npm run build
 *   pm2 start ecosystem.config.js
 *   pm2 save && pm2 startup systemd   # auto-start saat server reboot
 *
 * Update:  git pull && npm ci && npx prisma migrate deploy && npm run build && pm2 reload zars-portfolio
 */
module.exports = {
  apps: [
    {
      name: "zars-portfolio",
      cwd: __dirname, // mis. /var/www/zars.my.id
      script: "node_modules/next/dist/bin/next",
      args: "start -p 3000 -H 127.0.0.1", // hanya bisa diakses lewat Nginx
      // SQLite → 1 proses (fork). Jika memakai MySQL/MariaDB boleh:
      //   exec_mode: "cluster", instances: "max"
      exec_mode: "fork",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      kill_timeout: 5000,
      env: {
        NODE_ENV: "production",
        PORT: 3000,
        // Variabel lain (DATABASE_URL, AUTH_SECRET, ...) dibaca Next.js dari file .env
      },
      out_file: "./logs/out.log",
      error_file: "./logs/error.log",
      merge_logs: true,
      time: true,
    },
  ],
};
