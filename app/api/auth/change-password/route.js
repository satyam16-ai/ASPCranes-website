import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { requireAuth, parseBody, ok, fail, getIP, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/;

export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const { currentPassword, newPassword } = await parseBody(req);

    if (!currentPassword) return fail('Current password required.');
    if (!newPassword || newPassword.length < 8)
      return fail('New password must be at least 8 characters.');
    if (!PASSWORD_REGEX.test(newPassword))
      return fail('New password must include uppercase, lowercase, a digit, and a special character (!@#$%^&*).');

    await connectDB();
    const fullUser = await User.findById(user._id).select('+password');
    if (!(await fullUser.comparePassword(currentPassword))) {
      return fail('Current password is incorrect.');
    }
    fullUser.password = newPassword;
    await fullUser.save();

    console.log(`[AUDIT] PASSWORD_CHANGED | userId=${user._id} | ip=${getIP(req)}`);
    return ok({ message: 'Password changed successfully.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
