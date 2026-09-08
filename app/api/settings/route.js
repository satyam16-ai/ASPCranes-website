import { connectDB } from '@/lib/db';
import { Settings } from '@/lib/models/index';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/settings — Public
export async function GET() {
  try {
    await connectDB();
    let settings = await Settings.findOne();
    if (!settings) settings = await Settings.create({});
    return ok({ data: settings });
  } catch (e) { return err500(e); }
}

// PUT /api/settings — Admin
export async function PUT(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create(body);
    } else {
      settings = await Settings.findByIdAndUpdate(settings._id, body, { new: true });
    }

    broadcastNotification({
      type: 'settings_updated', title: '⚙️ Site Settings Updated',
      message: `${user.name} updated the site settings.`,
      actor: user._id, page: 'settings',
    });

    return ok({ message: 'Settings updated', data: settings });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
