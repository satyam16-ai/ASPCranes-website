import { connectDB } from '@/lib/db';
import { CareerApplication } from '@/lib/models/index';
import { requireAuth, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function PUT(req, { params }) {
  try {
    await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const app = await CareerApplication.findByIdAndUpdate(id, { isRead: true }, { new: true });
    if (!app) return fail('Application not found.', 404);
    return ok({ data: app });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
