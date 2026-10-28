/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Standalone output (Hostinger Node.js deployment) ─────────────────────
  output: 'standalone',

  // ── Disable Turbopack — use Webpack instead (Turbopack crashes on hosting) ─
  // turbopack: false,  // not valid config — use --no-turbopack flag in build script

  // ── Images ────────────────────────────────────────────────────────────────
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
