import { connectDB } from '@/lib/db';
import { Project } from '@/lib/models/index';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    await requireAuth(req);
    await connectDB();
    const projects = await Project.find({}).populate('categories').sort({ createdAt: -1 });
    return ok({ data: projects });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
