// ─── Hostinger Production Server ──────────────────────────────────────────────
// This file is the startup entry point for Hostinger Node.js hosting.
// It starts the Next.js production server on the PORT provided by Hostinger.

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const dev = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT || '3100', 10);

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  }).listen(port, (err) => {
    if (err) throw err;
    console.log(`✅ ASP Cranes running on port ${port}`);
    console.log(`🌐 Mode: ${dev ? 'development' : 'production'}`);
    console.log(`🔗 URL: ${process.env.NEXT_PUBLIC_APP_URL || `http://localhost:${port}`}`);
  });
});
