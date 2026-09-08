import { connectDB } from '@/lib/db';
import { Contact } from '@/lib/models/index';
import { requireAuth, parseBody, getIP, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// POST /api/contact — Public (submit form)
export async function POST(req) {
  try {
    const { name, email, phone, inquiry, message } = await parseBody(req);
    if (!name || !email || !message)
      return fail('Name, email, and message are required.');

    await connectDB();
    const contact = await Contact.create({
      name, email, phone, inquiry, message,
      ipAddress: getIP(req),
    });

    broadcastNotification({
      type: 'contact_received',
      title: '📩 New Contact Enquiry',
      message: `New enquiry from ${name} (${email})${inquiry ? ' — ' + inquiry : ''}.`,
      actor: null, page: 'contacts',
      meta: { contactId: contact._id, senderName: name, senderEmail: email, inquiry },
    });

    return NextResponse.json(
      { success: true, message: 'Thank you! We will get back to you soon.' },
      { status: 201 }
    );
  } catch (e) {
    return err500(e);
  }
}

// GET /api/contact — Admin
export async function GET(req) {
  try {
    await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const isRead    = searchParams.get('isRead');
    const isReplied = searchParams.get('isReplied');
    const search    = searchParams.get('search');
    const page      = parseInt(searchParams.get('page')  || '1');
    const limit     = parseInt(searchParams.get('limit') || '50');

    await connectDB();
    const query = {};
    if (isRead    !== null && isRead    !== undefined) query.isRead    = isRead    === 'true';
    if (isReplied !== null && isReplied !== undefined) query.isReplied = isReplied === 'true';
    if (search) query.$or = [
      { name:    { $regex: search, $options: 'i' } },
      { email:   { $regex: search, $options: 'i' } },
      { inquiry: { $regex: search, $options: 'i' } },
      { message: { $regex: search, $options: 'i' } },
    ];

    const skip = (page - 1) * limit;
    const [contacts, total] = await Promise.all([
      Contact.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      Contact.countDocuments(query),
    ]);

    return ok({ data: contacts, pagination: { page, limit, total } });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
