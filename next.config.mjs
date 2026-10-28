/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Standalone output (Hostinger Node.js deployment) ─────────────────────
  // Bundles only required files into .next/standalone — no need to deploy
  // the full node_modules. Start with: node .next/standalone/server.js
  output: 'standalone',

  // ── Images ────────────────────────────────────────────────────────────────
  // Allow images from any HTTP/HTTPS source (external URLs stored in DB)
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
      { protocol: 'http',  hostname: '**' },
    ],
  },

  // ── Body size for API routes (15 MB — matches backend limit) ─────────────
  experimental: {
    serverActions: {
      bodySizeLimit: '15mb',
    },
  },

  // ── React compiler ───────────────────────────────────────────────────────
  // reactCompiler: true,  // disabled — causes build crash on hosting servers

  // ── Headers: allow cross-origin access to uploaded static files ───────────
  async headers() {
    return [
      {
        source: '/uploads/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin',      value: '*' },
          { key: 'Cross-Origin-Resource-Policy',     value: 'cross-origin' },
          { key: 'Cache-Control',                    value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
};

export default nextConfig;
