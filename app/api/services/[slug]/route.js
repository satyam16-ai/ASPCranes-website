import { connectDB } from '@/lib/db';
import { Service } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/services/:slug — Public
export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    await connectDB();
    const service = await Service.findOne({ slug }).populate('categories');
    if (!service) return fail('Service not found', 404);
    return ok({ data: service });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/services/:id — Admin (MongoDB _id passed as slug param)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip slug from body — prevents unique constraint 500 on update
    const { slug: _s, __v, _id, createdAt, updatedAt, ...updateData } = body;

    const service = await Service.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );

    if (!service) return fail('Service not found', 404);

    // Populate separately — avoids chaining issue with Mongoose 8.x
    await service.populate('categories');

    broadcastNotification({
      type: 'service_updated',
      title: '⚙️ Service Updated',
      message: `${user.name} updated service: "${service.title}".`,
      actor: user._id, page: 'services',
      meta: { serviceId: service._id, serviceTitle: service.title },
    });

    return ok({ message: 'Service updated', data: service });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/services] Error:', e.message);
    return err500(e);
  }
}

// DELETE /api/services/:id — Admin
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    await connectDB();

    const service = await Service.findByIdAndDelete(id);
    if (!service) return fail('Service not found', 404);

    broadcastNotification({
      type: 'service_deleted',
      title: '🗑️ Service Deleted',
      message: `${user.name} deleted a service${service ? ': "' + service.title + '"' : ''}.`,
      actor: user._id, page: 'services',
      meta: { serviceTitle: service?.title },
    });

    return ok({ message: 'Service deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/services] Error:', e.message);
    return err500(e);
  }
}
