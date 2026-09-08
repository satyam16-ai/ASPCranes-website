import { connectDB } from '@/lib/db';
import Blog from '@/lib/models/Blog';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    await requireAuth(req);
    await connectDB();
    const blogs = await Blog.find({}).populate('categories').sort({ createdAt: -1 });
    return ok({ data: blogs });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
