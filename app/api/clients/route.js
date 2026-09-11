import { connectDB } from '@/lib/db';
import { Client } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/clients — Public
export async function GET() {
  try {
    await connectDB();
    const clients = await Client.find({ isActive: true }).sort({ order: 1 });
    return ok({ data: clients });
  } catch (e) { return err500(e); }
}

// POST /api/clients — Admin
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);

    // Validate required fields
    if (!body.name?.trim()) return fail('Client name is required.');

    await connectDB();
    const client = await Client.create(body);

    broadcastNotification({
      type: 'client_created', title: '🤝 New Client Added',
      message: `${user.name} added a new client: "${client.name}".`,
      actor: user._id, page: 'clients',
      meta: { clientId: client._id, clientName: client.name },
    });

    return NextResponse.json({ success: true, message: 'Client created', data: client }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[POST /api/clients] Error:', e.message);
    return err500(e);
  }
}
