import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

const VALID_TYPES = ['crane', 'service', 'project', 'blog'];

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    await connectDB();
    const query = { isActive: true };
    if (type) {
      if (!VALID_TYPES.includes(type)) return fail(`type must be one of: ${VALID_TYPES.join(', ')}`);
      query.type = type;
    }
    const categories = await Category.find(query).sort({ order: 1, name: 1 });
    return ok({ data: categories });
  } catch (e) { return err500(e); }
}

export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const { name, type, order, isActive } = await parseBody(req);
    if (!name || !name.trim()) return fail('Category name is required.');
    if (!VALID_TYPES.includes(type)) return fail(`type must be one of: ${VALID_TYPES.join(', ')}`);

    await connectDB();
    const category = await Category.create({ name: name.trim(), type, order, isActive });
    broadcastNotification({
      type: 'category_created', title: '🏷️ New Category Added',
      message: `${user.name} added a new ${type} category: "${category.name}".`,
      actor: user._id, page: 'categories',
      meta: { categoryId: category._id, categoryName: category.name, categoryType: type },
    });
    return NextResponse.json({ success: true, message: 'Category created', data: category }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    if (e.code === 11000) return NextResponse.json({ success: false, message: 'A category with this name already exists for this content type.' }, { status: 409 });
    return err500(e);
  }
}
