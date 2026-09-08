import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import Notification from '@/lib/models/Notification';
import { requireSuperAdmin, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// PUT /api/auth/admins/:id/grant — activate account
export async function PUT(req, { params }) {
  try {
    const { user: actor } = await requireSuperAdmin(req);
    const { id } = await params;

    await connectDB();
    const admin = await User.findByIdAndUpdate(
      id,
      { isActive: true, accessGrantedAt: new Date() },
      { new: true }
    ).select('-password -refreshToken');

    if (!admin) return fail('Admin not found.', 404);

    await Notification.create({
      recipient: admin._id, actor: actor._id,
      type: 'access_granted', title: 'Account Access Granted',
      message: `${actor.name} has restored your account access.`,
    });

    return ok({ message: 'Access granted.', data: admin });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
