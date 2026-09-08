import { connectDB } from '@/lib/db';
import { CareerApplication, Career, Settings } from '@/lib/models/index';
import { requireAuth, parseBody, getIP, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { sendCareerApplicationConfirmation } from '@/lib/mailer';
import { NextResponse } from 'next/server';

// POST /api/career-applications — Public
export async function POST(req) {
  try {
    const { careerId, name, email, phone, coverLetter } = await parseBody(req);
    if (!careerId || !name || !email || !coverLetter)
      return fail('Career ID, name, email, and cover letter are required.');

    await connectDB();
    const job = await Career.findOne({ _id: careerId, isActive: true });
    if (!job) return fail('This job opening is no longer available.', 404);

    const application = await CareerApplication.create({
      careerId,
      jobTitle:    job.title,
      name:        name.trim(),
      email:       email.trim().toLowerCase(),
      phone:       phone?.trim() || '',
      coverLetter: coverLetter.trim(),
      ipAddress:   getIP(req),
    });

    broadcastNotification({
      type: 'career_application_received',
      title: '📋 New Job Application',
      message: `${name} applied for "${job.title}".`,
      actor: null, page: 'careers',
      meta: { applicationId: application._id, applicantName: name, jobTitle: job.title },
    });

    // Confirmation email (fire-and-forget)
    const settings = await Settings.findOne().select('email').lean();
    sendCareerApplicationConfirmation({
      to: email, applicantName: name, jobTitle: job.title,
      companyEmail: settings?.email || process.env.CONTACT_RECEIVER,
    });

    return NextResponse.json(
      { success: true, message: 'Your application has been submitted successfully! We will get back to you soon.' },
      { status: 201 }
    );
  } catch (e) {
    return err500(e);
  }
}

// GET /api/career-applications — Admin
export async function GET(req) {
  try {
    await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const careerId = searchParams.get('careerId');
    const isRead   = searchParams.get('isRead');
    const page     = parseInt(searchParams.get('page')  || '1');
    const limit    = parseInt(searchParams.get('limit') || '20');

    await connectDB();
    const query = {};
    if (careerId) query.careerId = careerId;
    if (isRead !== null && isRead !== undefined) query.isRead = isRead === 'true';

    const skip = (page - 1) * limit;
    const [applications, total, unreadCount] = await Promise.all([
      CareerApplication.find(query)
        .populate('careerId', 'title department')
        .sort({ createdAt: -1 })
        .skip(skip).limit(limit),
      CareerApplication.countDocuments(query),
      CareerApplication.countDocuments({ isRead: false }),
    ]);

    return ok({
      data: applications,
      unreadCount,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
