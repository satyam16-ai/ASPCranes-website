// GET /api/catalogues/all — Admin: all catalogues (same as GET /api/catalogues but explicit endpoint)
// Used by dashboard stat card for count.

import { connectDB } from '@/lib/db';
import Catalogue from '@/lib/models/Catalogue';
import { requireAuth, ok, err500, generalLimiter } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function GET(req) {
  const limited = generalLimiter(req);
  if (limited) return limited;

  try {
    await requireAuth(req);
    await connectDB();
    const catalogues = await Catalogue.find()
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    return ok({ data: catalogues });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
