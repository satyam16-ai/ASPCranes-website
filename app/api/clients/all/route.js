import { connectDB } from '@/lib/db';
import { Client } from '@/lib/models/index';
import { requireAuth, ok, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    await requireAuth(req);
    await connectDB();
    const clients = await Client.find({}).sort({ order: 1 });
    return ok({ data: clients });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
