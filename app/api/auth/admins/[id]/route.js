import { connectDB } from '@/lib/db';
import User, { ALL_PAGES } from '@/lib/models/User';
import Notification from '@/lib/models/Notification';
import { requireSuperAdmin, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// PUT /api/auth/admins/:id — update admin (name/email/password/pages)
export async function PUT(req, { params }) {
  try {
    const { user: actor } = await requireSuperAdmin(req);
    const { name, email, password, allowedPages } = await parseBody(req);
    const { id } = await params;

    await connectDB();
    const admin = await User.findById(id).select('+password');
    if (!admin) return fail('Admin not found.', 404);
    if (admin.role === 'superadmin' && admin._id.toString() !== actor._id.toString()) {
      return fail('Cannot modify another superadmin.', 403);
    }

    const oldPages = [...(admin.allowedPages || [])];
    const updates = {};
    if (name && name.trim()) updates.name = name.trim();

    if (email && email.toLowerCase() !== admin.email) {
      const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: admin._id } });
      if (exists) return fail('Email already in use.');
      updates.email = email.toLowerCase();
    }

    if (password && password.length >= 6) {
      admin.password = password;
      await admin.save(); // triggers bcrypt hash via pre-save
    }

    if (allowedPages !== undefined) {
      updates.allowedPages = allowedPages.filter((p) => ALL_PAGES.includes(p));
    }

    const updated = await User.findByIdAndUpdate(id, updates, { new: true }).select('-password -refreshToken');

    // Notify page changes
    if (allowedPages !== undefined) {
      const newPages = updates.allowedPages;
      const added   = newPages.filter((p) => !oldPages.includes(p));
      const removed = oldPages.filter((p) => !newPages.includes(p));

      if (added.length > 0) {
        await Notification.create({
          recipient: admin._id, actor: actor._id,
          type: 'page_added', title: 'Page Access Granted',
          message: `${actor.name} granted you access to: ${added.join(', ')}.`,
          meta: { pages: added },
        });
      }
      if (removed.length > 0) {
        await Notification.create({
          recipient: admin._id, actor: actor._id,
          type: 'page_removed', title: 'Page Access Removed',
          message: `${actor.name} removed your access to: ${removed.join(', ')}.`,
          meta: { pages: removed },
        });
      }
    }

    return ok({ message: 'Admin updated.', data: updated });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// DELETE /api/auth/admins/:id — delete admin
export async function DELETE(req, { params }) {
  try {
    const { user: actor } = await requireSuperAdmin(req);
    const { id } = await params;

    await connectDB();
    const admin = await User.findById(id);
    if (!admin) return fail('Admin not found.', 404);
    if (admin.role === 'superadmin') return fail('Cannot delete a superadmin.', 403);

    await User.findByIdAndDelete(id);
    return ok({ message: 'Admin deleted.' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
