import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';
import { connectDB } from './db.js';
import User from './models/User.js';

// ─── Standard JSON response helpers ──────────────────────────────────────────
export const ok      = (data, status = 200)  => NextResponse.json({ success: true,  ...data }, { status });
export const fail    = (message, status = 400) => NextResponse.json({ success: false, message }, { status });
export const err500  = (e)                    => NextResponse.json({ success: false, message: e?.message || 'Server error' }, { status: 500 });

// ─── Get IP from Next.js request ─────────────────────────────────────────────
export function getIP(req) {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  );
}

// ─── Parse JSON body safely ───────────────────────────────────────────────────
export async function parseBody(req) {
  try { return await req.json(); } catch { return {}; }
}

// ─── JWT: extract + verify Bearer token ──────────────────────────────────────
function extractToken(req) {
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
}

// ─── protect middleware — returns { user } or throws NextResponse ─────────────
// Usage:  const { user } = await requireAuth(req);
export async function requireAuth(req) {
  const token = extractToken(req);
  if (!token) {
    throw NextResponse.json(
      { success: false, message: 'Not authorized. No token provided.' },
      { status: 401 }
    );
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    if (e.name === 'TokenExpiredError') {
      throw NextResponse.json(
        { success: false, message: 'Token expired.', code: 'TOKEN_EXPIRED' },
        { status: 401 }
      );
    }
    throw NextResponse.json(
      { success: false, message: 'Invalid token.' },
      { status: 401 }
    );
  }

  await connectDB();
  const user = await User.findById(decoded.id).select('-password -refreshToken');
  if (!user) {
    throw NextResponse.json(
      { success: false, message: 'Account no longer exists.', code: 'ACCOUNT_DELETED' },
      { status: 401 }
    );
  }
  if (!user.isActive) {
    throw NextResponse.json(
      { success: false, message: 'Account deactivated.', code: 'ACCOUNT_REVOKED' },
      { status: 401 }
    );
  }
  return { user };
}

// ─── requireSuperAdmin — requireAuth + role check ─────────────────────────────
export async function requireSuperAdmin(req) {
  const { user } = await requireAuth(req);
  if (user.role !== 'superadmin') {
    throw NextResponse.json(
      { success: false, message: `Role '${user.role}' is not authorized for this action.` },
      { status: 403 }
    );
  }
  return { user };
}

// ─── withAuth — handler wrapper that injects user ────────────────────────────
// Usage: export const GET = withAuth(async (req, ctx, user) => { ... });
export function withAuth(handler) {
  return async (req, ctx) => {
    try {
      const { user } = await requireAuth(req);
      return await handler(req, ctx, user);
    } catch (e) {
      if (e instanceof NextResponse) return e;
      return err500(e);
    }
  };
}

// ─── withSuperAdmin — handler wrapper for superadmin-only routes ──────────────
export function withSuperAdmin(handler) {
  return async (req, ctx) => {
    try {
      const { user } = await requireSuperAdmin(req);
      return await handler(req, ctx, user);
    } catch (e) {
      if (e instanceof NextResponse) return e;
      return err500(e);
    }
  };
}

// ─── Simple in-memory rate limiter (per IP, per route key) ───────────────────
// Lightweight substitute for express-rate-limit on Node/Hostinger VPS.
// Not shared across workers — use Redis for multi-process prod if needed.
const _windows = new Map();

export function rateLimit({ key = 'default', max = 100, windowMs = 15 * 60 * 1000 } = {}) {
  return function checkRate(req) {
    const ip = getIP(req);
    const mapKey = `${key}:${ip}`;
    const now = Date.now();
    const entry = _windows.get(mapKey);

    if (!entry || now > entry.resetAt) {
      _windows.set(mapKey, { count: 1, resetAt: now + windowMs });
      return null; // allowed
    }

    entry.count += 1;
    if (entry.count > max) {
      return NextResponse.json(
        { success: false, message: 'Too many requests. Please try again later.' },
        {
          status: 429,
          headers: { 'Retry-After': String(Math.ceil((entry.resetAt - now) / 1000)) },
        }
      );
    }
    return null; // allowed
  };
}

// Pre-built limiters matching Express backend config
export const generalLimiter = rateLimit({ key: 'general', max: 500, windowMs: 15 * 60 * 1000 });
export const authLimiter    = rateLimit({ key: 'auth',    max: 50,  windowMs: 15 * 60 * 1000 });

// ─── NoSQL sanitizer — strip $-prefixed keys from an object ──────────────────
export function sanitize(obj) {
  if (typeof obj !== 'object' || obj === null) return obj;
  if (Array.isArray(obj)) return obj.map(sanitize);
  return Object.fromEntries(
    Object.entries(obj)
      .filter(([k]) => !k.startsWith('$') && !k.includes('.'))
      .map(([k, v]) => [k, sanitize(v)])
  );
}

// ─── Generate JWT access + refresh token pair ─────────────────────────────────
export function generateTokens(userId) {
  const accessToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || '15m' }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
  );
  return { accessToken, refreshToken };
}
