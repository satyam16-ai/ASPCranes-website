import { connectDB } from '@/lib/db';
import { Career } from '@/lib/models/index';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    await requireAuth(req);
    await connectDB();
    const careers = await Career.find({}).sort({ order: 1, createdAt: -1 });
    return ok({ data: careers });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
