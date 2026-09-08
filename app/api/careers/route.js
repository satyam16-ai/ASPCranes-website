import { connectDB } from '@/lib/db';
import { Career } from '@/lib/models/index';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get('department');
    await connectDB();
    const query = { isActive: true };
    if (department && department !== 'All') query.department = department;
    const [careers, departments] = await Promise.all([
      Career.find(query).sort({ order: 1, createdAt: -1 }),
      Career.distinct('department', { isActive: true }),
    ]);
    return ok({ data: careers, departments });
  } catch (e) { return err500(e); }
}

export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();
    const career = await Career.create(body);
    broadcastNotification({
      type: 'career_created', title: '💼 New Job Opening Posted',
      message: `${user.name} posted a new job: "${career.title}"${career.department ? ' (' + career.department + ')' : ''}.`,
      actor: user._id, page: 'careers',
      meta: { careerId: career._id, careerTitle: career.title, department: career.department },
    });
    return NextResponse.json({ success: true, message: 'Job opening created', data: career }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
