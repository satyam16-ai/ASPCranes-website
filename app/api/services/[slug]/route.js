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

// PUT /api/services/:slug — Admin (id passed as slug param)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    const body = await parseBody(req);
    await connectDB();

    const service = await Service.findByIdAndUpdate(id, body, { new: true }).populate('categories');
    if (!service) return fail('Service not found', 404);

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
    return err500(e);
  }
}

// DELETE /api/services/:slug — Admin (id)
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    await connectDB();

    const service = await Service.findByIdAndDelete(id);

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
    return err500(e);
  }
}
