import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { authLimiter, generateTokens, getIP, parseBody, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function POST(req) {
  const limited = authLimiter(req);
  if (limited) return limited;

  const { email, password } = await parseBody(req);
  if (!email || !password) return fail('Email and password are required.');

  try {
    await connectDB();
    const ip = getIP(req);
    const ua = req.headers.get('user-agent') || 'unknown';

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password +refreshToken +loginAttempts +lockUntil');

    if (!user) {
      console.error(`[AUDIT] LOGIN_FAILED | email=${email} | ip=${ip} | reason=user_not_found`);
      return fail('Invalid email or password.', 401);
    }

    // Account lockout check
    if (user.isLocked) {
      const minutesLeft = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return fail(
        `Account locked due to too many failed attempts. Try again in ${minutesLeft} minute${minutesLeft !== 1 ? 's' : ''}.`,
        429
      );
    }

    const passwordMatch = await user.comparePassword(password);
    if (!passwordMatch) {
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      const attemptsLeft = Math.max(0, 5 - user.loginAttempts);
      if (user.loginAttempts >= 5) {
        user.lockUntil = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();
        return fail('Account locked due to too many failed attempts. Try again in 15 minutes.', 429);
      }
      await user.save();
      return fail(
        `Invalid email or password. ${attemptsLeft} attempt${attemptsLeft !== 1 ? 's' : ''} remaining before lockout.`,
        401
      );
    }

    if (!user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Your account access has been revoked. Please contact the administrator.', code: 'ACCOUNT_REVOKED' },
        { status: 401 }
      );
    }

    // Success — reset lockout, issue tokens
    user.loginAttempts = 0;
    user.lockUntil = null;
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    user.lastLogin = new Date();
    await user.save();

    const ALL_PAGES = User.ALL_PAGES || [
      'homepage','about','cranes','services','projects',
      'blogs','careers','categories','clients','faqs','contacts','settings',
    ];

    console.log(`[AUDIT] LOGIN_SUCCESS | userId=${user._id} | email=${email} | ip=${ip} | ua=${ua}`);

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          allowedPages: user.role === 'superadmin' ? ALL_PAGES : (user.allowedPages || []),
        },
      },
    });
  } catch (e) {
    return err500(e);
  }
}
