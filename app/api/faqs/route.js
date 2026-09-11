import { connectDB } from '@/lib/db';
import { FAQ } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    await connectDB();
    const faqs = await FAQ.find({ isActive: true }).sort({ order: 1 });
    return ok({ data: faqs });
  } catch (e) { return err500(e); }
}

export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);

    // Validate required fields
    if (!body.question?.trim()) return fail('Question is required.');
    if (!body.answer?.trim())   return fail('Answer is required.');

    await connectDB();
    const faq = await FAQ.create(body);

    broadcastNotification({
      type: 'faq_created', title: '❓ New FAQ Added',
      message: `${user.name} added a new FAQ: "${faq.question}".`,
      actor: user._id, page: 'faqs',
      meta: { faqId: faq._id, question: faq.question },
    });

    return NextResponse.json({ success: true, message: 'FAQ created', data: faq }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[POST /api/faqs] Error:', e.message);
    return err500(e);
  }
}
