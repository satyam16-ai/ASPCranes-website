import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';

export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const { name, email, avatar } = await parseBody(req);

    const updates = {};
    if (name && name.trim()) updates.name = name.trim();
    if (avatar !== undefined) updates.avatar = avatar;

    if (email && email !== user.email) {
      await connectDB();
      const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: user._id } });
      if (exists) return fail('Email already in use.');
      updates.email = email.toLowerCase();
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(user._id, updates, { new: true });
    return ok({ message: 'Profile updated.', data: updated });
  } catch (e) {
    if (e && e.status) return e;
    return err500(e);
  }
}
