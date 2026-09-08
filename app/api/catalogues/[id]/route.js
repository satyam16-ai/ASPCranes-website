// GET    /api/catalogues/:id  — Admin: single catalogue by _id
// PUT    /api/catalogues/:id  — Admin: update metadata / activate / archive
// DELETE /api/catalogues/:id  — Admin: delete (not allowed if currently active)

import { connectDB } from '@/lib/db';
import Catalogue from '@/lib/models/Catalogue';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { join } from 'path';

// GET /api/catalogues/:id
export async function GET(req, { params }) {
  try {
    await requireAuth(req);
    const { id } = await params;
    await connectDB();
    const catalogue = await Catalogue.findById(id).populate('uploadedBy', 'name email');
    if (!catalogue) return fail('Catalogue not found', 404);
    return ok({ data: catalogue });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// PUT /api/catalogues/:id
// Body can include: title, version, description, activateNow (bool), archive (bool)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();

    const catalogue = await Catalogue.findById(id);
    if (!catalogue) return fail('Catalogue not found', 404);

    const { title, version, description, activateNow, archive } = body;

    // ── Activate this catalogue ──────────────────────────────────────────────
    if (activateNow) {
      // Archive all currently active
      await Catalogue.updateMany(
        { isActive: true, _id: { $ne: id } },
        { $set: { isActive: false } }
      );
      catalogue.isActive    = true;
      catalogue.publishedAt = catalogue.publishedAt || new Date();
    }

    // ── Archive this catalogue ───────────────────────────────────────────────
    if (archive) {
      if (catalogue.isActive) {
        return fail('Cannot archive the currently active catalogue. Activate another catalogue first.', 400);
      }
      catalogue.isActive = false;
    }

    // ── Metadata updates ─────────────────────────────────────────────────────
    if (title !== undefined)       catalogue.title       = title.trim();
    if (version !== undefined)     catalogue.version     = version.trim();
    if (description !== undefined) catalogue.description = description.trim();

    await catalogue.save();
    await catalogue.populate('uploadedBy', 'name email');

    broadcastNotification({
      type: 'catalogue_updated',
      title: '📄 Catalogue Updated',
      message: activateNow
        ? `${user.name} activated catalogue: "${catalogue.title}"`
        : `${user.name} updated catalogue: "${catalogue.title}"`,
      actor: user._id,
      page: 'catalogue',
      meta: { catalogueId: catalogue._id },
    });

    return ok({ message: 'Catalogue updated successfully', data: catalogue });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// DELETE /api/catalogues/:id
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();

    const catalogue = await Catalogue.findById(id);
    if (!catalogue) return fail('Catalogue not found', 404);

    // ── Safety: never delete the currently active catalogue ──────────────────
    if (catalogue.isActive) {
      return fail('Cannot delete the currently active catalogue. Archive it first or activate another.', 400);
    }

    // ── Delete PDF from disk (best effort — don't fail if file missing) ──────
    if (catalogue.fileUrl && catalogue.fileUrl.startsWith('/uploads/')) {
      try {
        const relativePath = catalogue.fileUrl.replace(/^\//, '');
        const absPath = join(process.cwd(), 'public', relativePath);
        await unlink(absPath);
      } catch (_) { /* file may already be gone — ignore */ }
    }

    await Catalogue.findByIdAndDelete(id);

    broadcastNotification({
      type: 'catalogue_deleted',
      title: '🗑️ Catalogue Deleted',
      message: `${user.name} deleted catalogue: "${catalogue.title}"`,
      actor: user._id,
      page: 'catalogue',
      meta: { catalogueTitle: catalogue.title },
    });

    return ok({ message: 'Catalogue deleted successfully' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
