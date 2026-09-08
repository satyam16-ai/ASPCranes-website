import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { isMailConfigured } from '@/lib/mailer';
import { NextResponse } from 'next/server';

// GET /api/contact/check-smtp
export async function GET(req) {
  try {
    await requireAuth(req);
    return ok({ configured: isMailConfigured(), user: process.env.SMTP_USER || null });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
