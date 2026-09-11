import { connectDB } from '@/lib/db';
import { About } from '@/lib/models/index';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/about — Public
export async function GET() {
  try {
    await connectDB();
    let about = await About.findOne();
    if (!about) about = await About.create({});
    return ok({ data: about });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/about — Admin
export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const { __v, _id, createdAt, updatedAt, ...updateData } = body;

    let about = await About.findOne();
    if (!about) {
      about = await About.create(updateData);
    } else {
      about = await About.findByIdAndUpdate(
        about._id,
        { $set: updateData },
        { returnDocument: 'after', runValidators: false }
      );
    }

    broadcastNotification({
      type: 'about_updated',
      title: 'ℹ️ About Page Updated',
      message: `${user.name} updated the About page content.`,
      actor: user._id, page: 'about',
    });

    return ok({ message: 'About page updated', data: about });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/about] Error:', e.message);
    return err500(e);
  }
}
