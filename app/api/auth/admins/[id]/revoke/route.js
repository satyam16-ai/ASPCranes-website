import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import Notification from '@/lib/models/Notification';
import { requireSuperAdmin, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// PUT /api/auth/admins/:id/revoke — deactivate + invalidate token immediately
export async function PUT(req, { params }) {
  try {
    const { user: actor } = await requireSuperAdmin(req);
    const { id } = await params;

    if (id === actor._id.toString()) return fail('Cannot revoke your own access.', 403);

    await connectDB();
    const admin = await User.findByIdAndUpdate(
      id,
      { isActive: false, refreshToken: null, accessRevokedAt: new Date() },
      { new: true }
    ).select('-password -refreshToken');

    if (!admin) return fail('Admin not found.', 404);

    await Notification.create({
      recipient: admin._id, actor: actor._id,
      type: 'access_revoked', title: 'Account Access Revoked',
      message: `${actor.name} has revoked your account access.`,
    });

    return ok({ message: 'Access revoked.', data: admin });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
