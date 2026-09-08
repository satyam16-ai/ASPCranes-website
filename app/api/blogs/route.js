import { connectDB } from '@/lib/db';
import Blog from '@/lib/models/Blog';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/blogs — Public
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const tag      = searchParams.get('tag');
    const author   = searchParams.get('author');
    const search   = searchParams.get('search');
    const featured = searchParams.get('featured');
    const page     = parseInt(searchParams.get('page')  || '1');
    const limit    = parseInt(searchParams.get('limit') || '9');

    await connectDB();
    const query = { isPublished: true };
    if (category) query.category = { $regex: category, $options: 'i' };
    if (tag)      query.tags     = { $in: [tag] };
    if (author)   query.author   = { $regex: author, $options: 'i' };
    if (featured === 'true') query.isFeatured = true;
    if (search)   query.$or = [
      { title:   { $regex: search, $options: 'i' } },
      { excerpt: { $regex: search, $options: 'i' } },
      { content: { $regex: search, $options: 'i' } },
      { tags:    { $in: [new RegExp(search, 'i')] } },
    ];

    const skip = (page - 1) * limit;
    const [blogs, total, categories, tags, authors] = await Promise.all([
      Blog.find(query).populate('categories').sort({ publishedAt: -1 }).skip(skip).limit(limit),
      Blog.countDocuments(query),
      Blog.distinct('category', { isPublished: true }),
      Blog.distinct('tags',     { isPublished: true }),
      Blog.distinct('author',   { isPublished: true }),
    ]);

    return ok({
      data: blogs,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      meta: { categories, tags, authors },
    });
  } catch (e) {
    return err500(e);
  }
}

// POST /api/blogs — Admin
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const blog = await (await Blog.create(body)).populate('categories');

    broadcastNotification({
      type: 'blog_created',
      title: '📝 New Blog Post Published',
      message: `${user.name} published a new blog: "${blog.title}".`,
      actor: user._id, page: 'blogs',
      meta: { blogId: blog._id, blogTitle: blog.title, slug: blog.slug },
    });

    return NextResponse.json({ success: true, message: 'Blog created successfully', data: blog }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    if (e.code === 11000) return NextResponse.json({ success: false, message: 'Blog with this title already exists.' }, { status: 400 });
    return err500(e);
  }
}
