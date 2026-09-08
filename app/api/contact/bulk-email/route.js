import { connectDB } from '@/lib/db';
import { Contact } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { sendBulkEmail } from '@/lib/mailer';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// POST /api/contact/bulk-email
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const { contactIds, subject, body, cc, bcc, senderEmail } = await parseBody(req);

    if (!contactIds?.length || !subject || !body)
      return fail('contactIds, subject and body are required.');

    await connectDB();
    const contacts = await Contact.find({ _id: { $in: contactIds } });
    if (!contacts.length) return fail('No contacts found.', 404);

    const recipients = contacts.map((c) => ({ email: c.email, name: c.name }));
    const results = await sendBulkEmail({ recipients, subject, body, cc, bcc, senderEmail });

    await Contact.updateMany(
      { _id: { $in: contacts.map((c) => c._id) } },
      { $set: { isReplied: true, isRead: true } }
    );

    broadcastNotification({
      type: 'bulk_email_sent',
      title: '📧 Bulk Email Sent',
      message: `${user.name} sent bulk email to ${contacts.length} contacts.`,
      actor: user._id, page: 'contacts',
    });

    return ok({ message: `Bulk email sent to ${contacts.length} contacts.`, results });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
