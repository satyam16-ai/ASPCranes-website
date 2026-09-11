import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const { name, email, avatar } = await parseBody(req);

    const updates = {};
    if (name && name.trim()) updates.name = name.trim();
    if (avatar !== undefined) updates.avatar = avatar;

    await connectDB();

    if (email && email !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if (exists) return fail('Email already in use.');
      updates.email = email.toLowerCase();
    }

    const updated = await User.findByIdAndUpdate(
      user._id,
      { $set: updates },
      { new: true, runValidators: false }
    );
    if (!updated) return fail('User not found.', 404);
    return ok({ message: 'Profile updated.', data: updated });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/auth/profile] Error:', e.message);
    return err500(e);
  }
}
