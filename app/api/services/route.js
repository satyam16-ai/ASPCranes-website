import { connectDB } from '@/lib/db';
import { Service } from '@/lib/models/index';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/services — Public
export async function GET() {
  try {
    await connectDB();
    const services = await Service.find({ isActive: true }).populate('categories').sort({ order: 1 });
    return ok({ data: services });
  } catch (e) {
    return err500(e);
  }
}

// POST /api/services — Admin
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const service = await (await Service.create(body)).populate('categories');

    broadcastNotification({
      type: 'service_created',
      title: '⚙️ New Service Added',
      message: `${user.name} added a new service: "${service.title}".`,
      actor: user._id, page: 'services',
      meta: { serviceId: service._id, serviceTitle: service.title },
    });

    return NextResponse.json({ success: true, message: 'Service created', data: service }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
