import { connectDB } from '@/lib/db';
import { CareerApplication } from '@/lib/models/index';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function PUT(req) {
  try {
    await requireAuth(req);
    await connectDB();
    await CareerApplication.updateMany({ isRead: false }, { isRead: true });
    return ok({ message: 'All applications marked as read.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
