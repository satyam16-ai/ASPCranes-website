// GET  /api/catalogues    — Admin: list all catalogues (history)
// POST /api/catalogues    — Admin: create / upload a new catalogue record

import { connectDB } from '@/lib/db';
import Catalogue from '@/lib/models/Catalogue';
import { requireAuth, parseBody, ok, fail, err500, generalLimiter } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/catalogues — Admin only: full list for history table
export async function GET(req) {
  const limited = generalLimiter(req);
  if (limited) return limited;

  try {
    await requireAuth(req);
    await connectDB();
    const catalogues = await Catalogue.find()
      .populate('uploadedBy', 'name email')
      .sort({ createdAt: -1 });
    return ok({ data: catalogues });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// POST /api/catalogues — Admin: create new catalogue record (after PDF upload)
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const { title, version, description, fileName, originalName, fileUrl, fileSize, mimeType, activateNow } = body;

    if (!title?.trim())        return fail('Title is required');
    if (!fileName?.trim())     return fail('fileName is required');
    if (!originalName?.trim()) return fail('originalName is required');
    if (!fileUrl?.trim())      return fail('fileUrl is required');

    // If activating immediately, archive all current active ones first
    if (activateNow) {
      await Catalogue.updateMany({ isActive: true }, { $set: { isActive: false } });
    }

    const catalogue = await Catalogue.create({
      title: title.trim(),
      version: version?.trim() || '',
      description: description?.trim() || '',
      fileName,
      originalName,
      fileUrl,
      fileSize: fileSize || 0,
      mimeType: mimeType || 'application/pdf',
      isActive: !!activateNow,
      publishedAt: activateNow ? new Date() : null,
      uploadedBy: user._id,
    });

    await catalogue.populate('uploadedBy', 'name email');

    broadcastNotification({
      type: 'catalogue_created',
      title: '📄 New Catalogue Uploaded',
      message: `${user.name} uploaded catalogue: "${catalogue.title}" ${activateNow ? '(now active)' : ''}`,
      actor: user._id,
      page: 'catalogue',
      meta: { catalogueId: catalogue._id, catalogueTitle: catalogue.title },
    });

    return NextResponse.json(
      { success: true, message: 'Catalogue created successfully', data: catalogue },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
