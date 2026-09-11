import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';

export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    await connectDB();
    await User.findByIdAndUpdate(user._id, { refreshToken: null });
    return ok({ message: 'Logged out successfully.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
