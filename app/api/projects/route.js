import { connectDB } from '@/lib/db';
import { Project } from '@/lib/models/index';
import { requireAuth, parseBody, ok, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// GET /api/projects — Public
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');

    await connectDB();
    const query = { isActive: true };
    if (category && category !== 'All') query.category = category;

    const [projects, categories] = await Promise.all([
      Project.find(query).populate('categories').sort({ order: 1, createdAt: -1 }),
      Project.distinct('category', { isActive: true }),
    ]);

    return ok({ data: projects, categories });
  } catch (e) {
    return err500(e);
  }
}

// POST /api/projects — Admin
export async function POST(req) {
  try {
    const { user } = await requireAuth(req);
    const body = await parseBody(req);
    await connectDB();

    const project = await (await Project.create(body)).populate('categories');

    broadcastNotification({
      type: 'project_created',
      title: '🏆 New Project Added',
      message: `${user.name} added a new project: "${project.title}".`,
      actor: user._id, page: 'projects',
      meta: { projectId: project._id, projectTitle: project.title },
    });

    return NextResponse.json({ success: true, message: 'Project created', data: project }, { status: 201 });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }
}
