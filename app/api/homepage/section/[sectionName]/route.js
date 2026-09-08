import { connectDB } from '@/lib/db';
import Homepage from '@/lib/models/Homepage';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// PUT /api/homepage/section/:sectionName — patch a specific section
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { sectionName } = await params;
    const body = await parseBody(req);

    await connectDB();
    let homepage = await Homepage.findOne();
    if (!homepage) homepage = await Homepage.create({});

    homepage[sectionName] = { ...homepage[sectionName], ...body };
    await homepage.save();

    broadcastNotification({
      type: 'homepage_updated',
      title: '🏠 Homepage Section Updated',
      message: `${user.name} updated homepage section: "${sectionName}".`,
      actor: user._id,
      page: 'homepage',
      meta: { section: sectionName },
    });

    return ok({ message: `${sectionName} updated successfully`, data: homepage });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
