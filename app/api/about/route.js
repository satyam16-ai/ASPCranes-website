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

    let about = await About.findOne();
    if (!about) {
      about = await About.create(body);
    } else {
      about = await About.findByIdAndUpdate(about._id, body, { new: true });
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
    return err500(e);
  }
}
