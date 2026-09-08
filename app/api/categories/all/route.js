import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/index';
import { requireAuth, ok, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';

const VALID_TYPES = ['crane', 'service', 'project', 'blog'];

export async function GET(req) {
  try {
    await requireAuth(req);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    await connectDB();
    const query = {};
    if (type) {
      if (!VALID_TYPES.includes(type)) return fail(`type must be one of: ${VALID_TYPES.join(', ')}`);
      query.type = type;
    }
    const categories = await Category.find(query).sort({ type: 1, order: 1, name: 1 });
    return ok({ data: categories });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
