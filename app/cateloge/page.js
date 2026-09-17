// ─── Public Catalogue Route ────────────────────────────────────────────────────
// URL: https://aspcranes.com/cateloge
// PERMANENT URL encoded in the QR code.
// Resolves to whichever catalogue is currently isActive=true in DB.

import { redirect } from 'next/navigation';
import { connectDB } from '@/lib/db';
import Catalogue from '@/lib/models/Catalogue';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const metadata = {
  title: 'ASP Cranes Catalogue',
  description: 'Download the latest ASP Cranes product catalogue.',
  robots: { index: false, follow: false },
};

// ── Fallback pages ────────────────────────────────────────────────────────────
function ComingSoon() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>ASP Cranes Catalogue</title>
        <style>{`
          *{margin:0;padding:0;box-sizing:border-box}
          body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
            background:#0f172a;color:#e2e8f0;display:flex;align-items:center;
            justify-content:center;min-height:100vh;padding:2rem}
          .card{background:rgba(30,41,59,0.8);border:1px solid rgba(51,65,85,0.6);
            border-radius:1rem;padding:3rem 2rem;text-align:center;max-width:420px}
          .icon{font-size:3rem;margin-bottom:1rem}
          h1{font-size:1.25rem;font-weight:700;color:#fff;margin-bottom:.5rem}
          p{color:#94a3b8;font-size:.9rem;line-height:1.6}
          a{color:#ef4444;text-decoration:none;margin-top:1.5rem;display:inline-block;font-weight:600}
        `}</style>
      </head>
      <body>
        <div className="card">
          <div className="icon">📄</div>
          <h1>Catalogue Coming Soon</h1>
          <p>The ASP Cranes product catalogue will be available here shortly.</p>
          <a href="https://aspcranes.com">← Back to aspcranes.com</a>
        </div>
      </body>
    </html>
  );
}

function ErrorPage() {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>ASP Cranes Catalogue</title>
        <style>{`
          *{margin:0;padding:0;box-sizing:border-box}
          body{font-family:sans-serif;background:#0f172a;color:#e2e8f0;
            display:flex;align-items:center;justify-content:center;min-height:100vh}
          .wrap{text-align:center;padding:2rem}
          p{color:#94a3b8;margin-top:.5rem}
          a{color:#ef4444;text-decoration:none;display:inline-block;margin-top:1.5rem;font-weight:600}
        `}</style>
      </head>
      <body>
        <div className="wrap">
          <div style={{fontSize:'2.5rem'}}>⚠️</div>
          <h2 style={{marginTop:'1rem',color:'#fff'}}>Unable to load catalogue</h2>
          <p>Please try again shortly or contact ASP Cranes directly.</p>
          <a href="https://aspcranes.com">← Back to aspcranes.com</a>
        </div>
      </body>
    </html>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default async function CatelogePage() {
  let pdfUrl = null;

  // Step 1: Get active catalogue URL (separate try/catch from redirect)
  try {
    await connectDB();

    // Use returnDocument:'after' — Mongoose 8.x compatible (no deprecated 'new:true')
    const catalogue = await Catalogue.findOneAndUpdate(
      { isActive: true },
      { $inc: { viewCount: 1 }, $set: { lastViewedAt: new Date() } },
      { returnDocument: 'after', sort: { publishedAt: -1 } }
    );

    if (!catalogue || !catalogue.fileUrl) {
      console.log('[/cateloge] No active catalogue found in DB');
      return <ComingSoon />;
    }

    // Build absolute URL
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://aspcranes.com';
    pdfUrl = catalogue.fileUrl.startsWith('http')
      ? catalogue.fileUrl
      : `${baseUrl}${catalogue.fileUrl}`;

    console.log('[/cateloge] Redirecting to:', pdfUrl);
  } catch (err) {
    console.error('[/cateloge] DB Error:', err.message);
    return <ErrorPage />;
  }

  // Step 2: redirect OUTSIDE try/catch — Next.js redirect throws internally
  // and must not be caught
  redirect(pdfUrl);
}
