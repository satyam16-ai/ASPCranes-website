import { connectDB } from '@/lib/db';
import Blog from '@/lib/models/Blog';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/blogs/:slug — Public (increments views)
export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    await connectDB();
    const blog = await Blog.findOne({ slug, isPublished: true }).populate('categories');
    if (!blog) return fail('Blog not found', 404);

    blog.views += 1;
    await blog.save();

    const related = await Blog.find({
      category: blog.category,
      _id: { $ne: blog._id },
      isPublished: true,
    }).limit(3);

    return ok({ data: blog, related });
  } catch (e) {
    return err500(e);
  }
}

// PUT /api/blogs/:id — Admin (MongoDB _id passed as slug param)
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    const body = await parseBody(req);
    await connectDB();

    // Strip slug from body — prevents unique constraint 500 on update
    const { slug: _s, __v, _id, createdAt, updatedAt, ...updateData } = body;

    const blog = await Blog.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );

    if (!blog) return fail('Blog not found', 404);

    // Populate separately — avoids chaining issue with Mongoose 8.x
    await blog.populate('categories');

    broadcastNotification({
      type: 'blog_updated',
      title: '📝 Blog Post Updated',
      message: `${user.name} updated blog: "${blog.title}".`,
      actor: user._id, page: 'blogs',
      meta: { blogId: blog._id, blogTitle: blog.title },
    });

    return ok({ message: 'Blog updated successfully', data: blog });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/blogs] Error:', e.message);
    return err500(e);
  }
}

// DELETE /api/blogs/:id — Admin
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { slug: id } = await params;
    await connectDB();

    const blog = await Blog.findByIdAndDelete(id);
    if (!blog) return fail('Blog not found', 404);

    broadcastNotification({
      type: 'blog_deleted',
      title: '🗑️ Blog Post Deleted',
      message: `${user.name} deleted blog: "${blog.title}".`,
      actor: user._id, page: 'blogs',
      meta: { blogTitle: blog.title },
    });

    return ok({ message: 'Blog deleted successfully' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/blogs] Error:', e.message);
    return err500(e);
  }
}
