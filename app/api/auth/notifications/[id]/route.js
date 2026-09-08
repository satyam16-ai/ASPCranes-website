import { connectDB } from '@/lib/db';
import Notification from '@/lib/models/Notification';
import { requireAuth, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// DELETE /api/auth/notifications/:id — delete single notification
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const n = await Notification.findOneAndDelete({ _id: id, recipient: user._id });
    if (!n) return fail('Notification not found.', 404);
    return ok({ message: 'Notification deleted.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
