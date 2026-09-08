import { connectDB } from '@/lib/db';
import { Contact } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/contact/:id
export async function GET(req, { params }) {
  try {
    await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const contact = await Contact.findById(id);
    if (!contact) return fail('Contact not found', 404);
    return ok({ data: contact });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// PUT /api/contact/:id — mark read / update fields
export async function PUT(req, { params }) {
  try {
    await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();
    const contact = await Contact.findByIdAndUpdate(id, body, { new: true });
    if (!contact) return fail('Contact not found', 404);
    return ok({ data: contact });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// DELETE /api/contact/:id
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const contact = await Contact.findByIdAndDelete(id);
    broadcastNotification({
      type: 'contact_deleted',
      title: '🗑️ Enquiry Deleted',
      message: `${user.name} deleted an enquiry${contact ? ' from ' + contact.name : ''}.`,
      actor: user._id, page: 'contacts',
      meta: { senderName: contact?.name },
    });
    return ok({ message: 'Contact deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
