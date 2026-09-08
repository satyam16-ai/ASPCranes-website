import { connectDB } from '@/lib/db';
import Crane from '@/lib/models/Crane';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

// GET /api/cranes/all — Admin (includes inactive)
export async function GET(req) {
  try {
    await requireAuth(req);
    await connectDB();
    const cranes = await Crane.find({}).populate('categories').sort({ order: 1, createdAt: -1 });
    return ok({ data: cranes });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
