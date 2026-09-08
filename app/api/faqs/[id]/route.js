import { connectDB } from '@/lib/db';
import { FAQ } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();
    const faq = await FAQ.findByIdAndUpdate(id, body, { new: true });
    if (!faq) return fail('FAQ not found', 404);
    broadcastNotification({
      type: 'faq_updated', title: '❓ FAQ Updated',
      message: `${user.name} updated FAQ: "${faq.question}".`,
      actor: user._id, page: 'faqs',
      meta: { faqId: faq._id, question: faq.question },
    });
    return ok({ message: 'FAQ updated', data: faq });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const faq = await FAQ.findByIdAndDelete(id);
    broadcastNotification({
      type: 'faq_deleted', title: '🗑️ FAQ Deleted',
      message: `${user.name} deleted FAQ${faq ? ': "' + faq.question + '"' : ''}.`,
      actor: user._id, page: 'faqs',
      meta: { question: faq?.question },
    });
    return ok({ message: 'FAQ deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
