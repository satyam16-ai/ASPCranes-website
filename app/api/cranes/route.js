import { connectDB } from '@/lib/db';
import Crane from '@/lib/models/Crane';
import { requireAuth, parseBody, generalLimiter, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/cranes — Public
export async function GET(req) {
  const limited = generalLimiter(req);
  if (limited) return limited;

  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const featured  = searchParams.get('featured');
    const search    = searchParams.get('search');
    const page      = parseInt(searchParams.get('page')  || '1');
    const limit     = parseInt(searchParams.get('limit') || '20');

    await connectDB();
    const query = { isActive: true };
    if (category) query.category = category;
    if (featured === 'true') query.isFeatured = true;
    if (search) query.$or = [
      { name:        { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];

    const skip = (page - 1) * limit;
    const [cranes, total] = await Promise.all([
      Crane.find(query).populate('categories').sort({ order: 1, createdAt: -1 }).skip(skip).limit(limit),
      Crane.countDocuments(query),
    ]);

    return ok({
      data: cranes,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (e) {
    return err500(e);
  }
}

// POST /api/cranes — Admin
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const crane = await (await Crane.create(body)).populate('categories');

    broadcastNotification({
      type: 'crane_created',
      title: '🏗️ New Crane Added',
      message: `${user.name} added a new crane: "${crane.name}".`,
      actor: user._id, page: 'cranes',
      meta: { craneId: crane._id, craneName: crane.name },
    });

    return NextResponse.json({ success: true, message: 'Crane created successfully', data: crane }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    if (e.code === 11000) return NextResponse.json({ success: false, message: 'Crane with this name already exists.' }, { status: 400 });
    return err500(e);
  }
}
