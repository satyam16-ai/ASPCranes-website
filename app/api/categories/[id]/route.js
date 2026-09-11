import { connectDB } from '@/lib/db';
import { Category } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip slug — prevents unique index conflict on update
    const { slug: _s, __v, _id, createdAt, updatedAt, ...updateData } = body;

    const category = await Category.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );
    if (!category) return fail('Category not found', 404);

    broadcastNotification({
      type: 'category_updated', title: '🏷️ Category Updated',
      message: `${user.name} updated category: "${category.name}".`,
      actor: user._id, page: 'categories',
      meta: { categoryId: category._id, categoryName: category.name },
    });

    return ok({ message: 'Category updated', data: category });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    if (e.code === 11000) return NextResponse.json({ success: false, message: 'A category with this name already exists for this content type.' }, { status: 409 });
    console.error('[PUT /api/categories] Error:', e.message);
    return err500(e);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();

    const category = await Category.findByIdAndDelete(id);
    if (!category) return fail('Category not found', 404);

    broadcastNotification({
      type: 'category_deleted', title: '🗑️ Category Deleted',
      message: `${user.name} deleted category: "${category.name}".`,
      actor: user._id, page: 'categories',
      meta: { categoryName: category.name, categoryType: category.type },
    });

    return ok({ message: 'Category deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/categories] Error:', e.message);
    return err500(e);
  }
}
