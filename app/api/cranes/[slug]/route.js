import { connectDB } from '@/lib/db';
import Crane from '@/lib/models/Crane';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/cranes/:slug — Public
export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    await connectDB();
    const crane = await Crane.findOne({ slug, isActive: true }).populate('categories');
    if (!crane) return fail('Crane not found', 404);
    return ok({ data: crane });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/cranes/:id — Admin (MongoDB _id passed as slug param)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip slug from body — prevents unique constraint 500 on update
    const { slug: _s, __v, _id, createdAt, updatedAt, ...updateData } = body;

    const crane = await Crane.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );

    if (!crane) return fail('Crane not found', 404);

    // Populate separately — avoids chaining issue with Mongoose 8.x
    await crane.populate('categories');

    broadcastNotification({
      type: 'crane_updated',
      title: '🏗️ Crane Updated',
      message: `${user.name} updated crane: "${crane.name}".`,
      actor: user._id, page: 'cranes',
      meta: { craneId: crane._id, craneName: crane.name },
    });

    return ok({ message: 'Crane updated successfully', data: crane });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/cranes] Error:', e.message);
    return err500(e);
  }
}

// DELETE /api/cranes/:id — Admin
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    await connectDB();

    const crane = await Crane.findByIdAndDelete(id);
    if (!crane) return fail('Crane not found', 404);

    broadcastNotification({
      type: 'crane_deleted',
      title: '🗑️ Crane Deleted',
      message: `${user.name} deleted crane: "${crane.name}".`,
      actor: user._id, page: 'cranes',
      meta: { craneName: crane.name },
    });

    return ok({ message: 'Crane deleted successfully' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/cranes] Error:', e.message);
    return err500(e);
  }
}
