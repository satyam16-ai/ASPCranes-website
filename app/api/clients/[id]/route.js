import { connectDB } from '@/lib/db';
import { Client } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip immutable/metadata fields — prevents _id immutable error in production
    const { __v, _id, createdAt, updatedAt, ...updateData } = body;

    const client = await Client.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );
    if (!client) return fail('Client not found', 404);

    broadcastNotification({
      type: 'client_updated', title: '🤝 Client Updated',
      message: `${user.name} updated client: "${client.name}".`,
      actor: user._id, page: 'clients',
      meta: { clientId: client._id, clientName: client.name },
    });

    return ok({ message: 'Client updated', data: client });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/clients] Error:', e.message);
    return err500(e);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();

    const client = await Client.findByIdAndDelete(id);
    if (!client) return fail('Client not found', 404);

    broadcastNotification({
      type: 'client_deleted', title: '🗑️ Client Deleted',
      message: `${user.name} deleted client: "${client.name}".`,
      actor: user._id, page: 'clients',
      meta: { clientName: client.name },
    });

    return ok({ message: 'Client deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/clients] Error:', e.message);
    return err500(e);
  }
}
