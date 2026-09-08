// ─── PM2 Process Manager Config (Hostinger Node.js) ──────────────────────────
// If Hostinger uses PM2, this file manages the process.
// Run: pm2 start ecosystem.config.js

module.exports = {
  apps: [
    {
      name: 'asp-cranes',
      script: 'server.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3100,
      },
    },
  ],
};
