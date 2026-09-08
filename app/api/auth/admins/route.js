import { connectDB } from '@/lib/db';
import User, { ALL_PAGES } from '@/lib/models/User';
import Notification from '@/lib/models/Notification';
import { requireSuperAdmin, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// GET /api/auth/admins — list all admins (superadmin only)
export async function GET(req) {
  try {
    await requireSuperAdmin(req);
    await connectDB();
    const admins = await User.find({}).select('-password -refreshToken').sort({ createdAt: -1 });
    return ok({ data: admins });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}

// POST /api/auth/admins — create new admin (superadmin only)
export async function POST(req) {
  try {
    const { user: actor } = await requireSuperAdmin(req);
    const { name, email, password, allowedPages = [] } = await parseBody(req);

    if (!name || !name.trim()) return fail('Name required.');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Valid email required.');
    if (!password || password.length < 8) return fail('Password must be at least 8 characters.');

    const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/;
    if (!PASSWORD_REGEX.test(password))
      return fail('Password must include uppercase, lowercase, a digit, and a special character (!@#$%^&*).');

    await connectDB();
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return fail('Email already exists.');

    const validPages = (allowedPages || []).filter((p) => ALL_PAGES.includes(p));
    const newAdmin = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: 'admin',
      allowedPages: validPages,
      accessGrantedAt: new Date(),
    });

    // Notify new admin
    await Notification.create({
      recipient: newAdmin._id,
      actor: actor._id,
      type: 'access_granted',
      title: 'Account Created',
      message: `Your admin account has been created by ${actor.name}. You now have access to: ${validPages.length > 0 ? validPages.join(', ') : 'no pages yet'}.`,
      meta: { pages: validPages },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Admin created successfully.',
        data: {
          id: newAdmin._id,
          name: newAdmin.name,
          email: newAdmin.email,
          role: newAdmin.role,
          allowedPages: newAdmin.allowedPages,
          createdAt: newAdmin.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
