import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// Keep in sync with User.js ALL_PAGES
const ALL_PAGES = [
  'homepage','about','cranes','services','projects',
  'blogs','careers','categories','clients','faqs',
  'contacts','settings','catalogue',
];

export async function GET(req) {
  try {
    const { user } = await requireAuth(req);
    const u = user.toObject ? user.toObject() : { ...user };
    if (u.role === 'superadmin') u.allowedPages = ALL_PAGES;
    return ok({ data: u });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
