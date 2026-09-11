import { connectDB } from '@/lib/db';
import { Project } from '@/lib/models/index';
import { requireAuth, parseBody, ok, fail, err500 } from '@/lib/apiHelpers';
import { broadcastNotification } from '@/lib/notify';
import { NextResponse } from 'next/server';

// PUT /api/projects/:id — Admin
export async function PUT(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    const body = await parseBody(req);
    await connectDB();

    const { __v, _id, createdAt, updatedAt, ...updateData } = body;

    const project = await Project.findByIdAndUpdate(
      id,
      { $set: updateData },
      { returnDocument: 'after', runValidators: false }
    );

    if (!project) return fail('Project not found', 404);

    // Populate separately — avoids chaining issue with Mongoose 8.x
    await project.populate('categories');

    broadcastNotification({
      type: 'project_updated',
      title: '🏆 Project Updated',
      message: `${user.name} updated project: "${project.title}".`,
      actor: user._id, page: 'projects',
      meta: { projectId: project._id, projectTitle: project.title },
    });

    return ok({ message: 'Project updated', data: project });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[PUT /api/projects] Error:', e.message);
    return err500(e);
  }
}

// DELETE /api/projects/:id — Admin
export async function DELETE(req, { params }) {
  try {
    const { user } = await requireAuth(req);
    const { id } = await params;
    await connectDB();

    const project = await Project.findByIdAndDelete(id);
    if (!project) return fail('Project not found', 404);

    broadcastNotification({
      type: 'project_deleted',
      title: '🗑️ Project Deleted',
      message: `${user.name} deleted a project${project ? ': "' + project.title + '"' : ''}.`,
      actor: user._id, page: 'projects',
      meta: { projectTitle: project?.title },
    });

    return ok({ message: 'Project deleted' });
  } catch (e) {
    if (e instanceof NextResponse) return e;
    console.error('[DELETE /api/projects] Error:', e.message);
    return err500(e);
  }
}
