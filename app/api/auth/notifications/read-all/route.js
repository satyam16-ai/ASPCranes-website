import { connectDB } from '@/lib/db';
import Notification from '@/lib/models/Notification';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// PUT /api/auth/notifications/read-all — mark all as read
export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    await connectDB();
    await Notification.updateMany({ recipient: user._id, isRead: false }, { isRead: true });
    return ok({ message: 'All notifications marked as read.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
