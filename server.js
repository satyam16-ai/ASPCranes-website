// ─── Hostinger Production Server (Next.js Standalone) ────────────────────────
// After `npm run build`, Next.js generates .next/standalone/server.js
// This file simply boots that standalone server with the correct PORT.
//
// Deploy steps on Hostinger:
//   1. npm run build
//   2. Copy public/        → .next/standalone/public/
//   3. Copy .next/static/  → .next/standalone/.next/static/
//   4. Set startup file to: .next/standalone/server.js
//      OR keep startup file as server.js (this file) — both work.

const path = require('path');

// Point NODE_PATH so the standalone bundle finds its dependencies
process.env.PORT = process.env.PORT || '3100';
process.env.HOSTNAME = process.env.HOSTNAME || '0.0.0.0';

// Boot the standalone server Next.js generated
require(path.join(__dirname, '.next', 'standalone', 'server.js'));
