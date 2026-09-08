import { connectDB } from '@/lib/db';
import { Contact } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// DELETE /api/contact/bulk — bulk delete
export async function DELETE(req) {
  try {
    await requireAuth(req);
    const { ids } = await parseBody(req);
    if (!ids?.length) return fail('No IDs provided.');
    await connectDB();
    await Contact.deleteMany({ _id: { $in: ids } });
    return ok({ message: `${ids.length} contacts deleted.` });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
