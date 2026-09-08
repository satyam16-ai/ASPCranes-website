import { connectDB } from '@/lib/db';
import Notification from '@/lib/models/Notification';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// GET /api/auth/notifications — get own notifications (last 50)
export async function GET(req) {
  try {
    const { user } = await requireAuth(req);
    await connectDB();

    const notifications = await Notification.find({ recipient: user._id })
      .populate('actor', 'name email')
      .sort({ createdAt: -1 })
      .limit(50);

    const unreadCount = await Notification.countDocuments({ recipient: user._id, isRead: false });

    return ok({ data: notifications, unreadCount });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// DELETE /api/auth/notifications — clear ALL notifications for current user
export async function DELETE(req) {
  try {
    const { user } = await requireAuth(req);
    await connectDB();
    await Notification.deleteMany({ recipient: user._id });
    return ok({ message: 'All notifications cleared.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
