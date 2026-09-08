import { connectDB } from '@/lib/db';
import { Contact } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { sendContactReply } from '@/lib/mailer';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// POST /api/contact/:id/reply
export async function POST(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const { subject, body, cc, bcc, fromEmail } = await parseBody(req);

    if (!subject || !body) return fail('Subject and body are required.');

    await connectDB();
    const contact = await Contact.findById(id);
    if (!contact) return fail('Contact not found', 404);

    await sendContactReply({
      to:     contact.email,
      toName: contact.name,
      from:   fromEmail || process.env.SMTP_USER,
      subject, body, cc, bcc,
    });

    contact.isReplied = true;
    contact.isRead    = true;
    contact.replyHistory = contact.replyHistory || [];
    contact.replyHistory.push({
      subject, body,
      cc:     cc  || '',
      bcc:    bcc || '',
      sentBy: user?.email || fromEmail || process.env.SMTP_USER,
      sentAt: new Date(),
    });
    await contact.save();

    broadcastNotification({
      type: 'contact_replied',
      title: '✉️ Reply Sent',
      message: `${user.name} replied to ${contact.name} (${contact.email}).`,
      actor: user._id, page: 'contacts',
    });

    return ok({ message: 'Reply sent successfully.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
