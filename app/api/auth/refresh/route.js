import { connectDB } from '@/lib/db';
import User from '@/lib/models/User';
import { generateTokens, getIP, parseBody, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

export async function POST(req) {
  const { refreshToken } = await parseBody(req);
  if (!refreshToken) return fail('Refresh token required.', 401);

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    await connectDB();
    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      return fail('Invalid refresh token.', 401);
    }
    if (!user.isActive) {
      return NextResponse.json(
        { success: false, message: 'Account access revoked.', code: 'ACCOUNT_REVOKED' },
        { status: 401 }
      );
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(user._id);
    user.refreshToken = newRefreshToken;
    await user.save();

    console.log(`[AUDIT] TOKEN_REFRESHED | userId=${user._id} | ip=${getIP(req)}`);

    return NextResponse.json({
      success: true,
      data: { accessToken, refreshToken: newRefreshToken },
    });
  } catch (e) {
    return fail('Invalid or expired refresh token.', 401);
  }
}
