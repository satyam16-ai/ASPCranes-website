import { connectDB } from '@/lib/db';
import { Career } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/careers/:slug — Public
export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    await connectDB();
    const career = await Career.findOne({ slug, isActive: true });
    if (!career) return fail('Job opening not found', 404);
    return ok({ data: career });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/careers/:id — Admin (MongoDB _id as slug param)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip slug from body — prevents unique constraint 500 on update
    const { slug: _s, __v, _id, createdAt, updatedAt, ...updateData } = body;

    const career = await Career.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );

    if (!career) return fail('Job opening not found', 404);

    broadcastNotification({
      type: 'career_updated',
      title: '💼 Job Opening Updated',
      message: `${user.name} updated job: "${career.title}".`,
      actor: user._id, page: 'careers',
      meta: { careerId: career._id, careerTitle: career.title },
    });

    return ok({ message: 'Job opening updated', data: career });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/careers] Error:', e.message);
    return err500(e);
  }
}

// DELETE /api/careers/:id — Admin
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    await connectDB();

    const career = await Career.findByIdAndDelete(id);
    if (!career) return fail('Job opening not found', 404);

    broadcastNotification({
      type: 'career_deleted',
      title: '🗑️ Job Opening Deleted',
      message: `${user.name} deleted job: "${career.title}".`,
      actor: user._id, page: 'careers',
      meta: { careerTitle: career.title },
    });

    return ok({ message: 'Job opening deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/careers] Error:', e.message);
    return err500(e);
  }
}
