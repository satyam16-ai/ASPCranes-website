import { connectDB } from '@/lib/db';
import Homepage from '@/lib/models/Homepage';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/homepage — Public
export async function GET() {
  try {
    await connectDB();
    let homepage = await Homepage.findOne();
    if (!homepage) homepage = await Homepage.create({});
    return ok({ data: homepage });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/homepage — Admin
export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const { __v, _id, createdAt, updatedAt, ...updateData } = body;

    let homepage = await Homepage.findOne();
    if (!homepage) {
      homepage = await Homepage.create(updateData);
    } else {
      homepage = await Homepage.findByIdAndUpdate(
        homepage._id,
        { $set: updateData },
        { returnDocument: 'after', runValidators: false }
      );
    }

    broadcastNotification({
      type: 'homepage_updated',
      title: '🏠 Homepage Updated',
      message: `${user.name} updated the homepage content.`,
      actor: user._id,
      page: 'homepage',
    });

    return ok({ message: 'Homepage updated successfully', data: homepage });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/homepage] Error:', e.message);
    return err500(e);
  }
}
