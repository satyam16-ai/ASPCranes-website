import { connectDB } from '@/lib/db';
import Notification from '@/lib/models/Notification';
import { requireAuth, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// PUT /api/auth/notifications/:id/read — mark single notification as read
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const n = await Notification.findOneAndUpdate(
      { _id: id, recipient: user._id },
      { isRead: true },
      { new: true }
    );
    if (!n) return fail('Notification not found.', 404);
    return ok({ data: n });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
