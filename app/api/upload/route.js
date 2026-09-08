import { requireAuth, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// DELETE /api/upload?url=/uploads/images/filename.jpg
export async function DELETE(req) {
  try {
    await requireAuth(req);
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }

  try {
    const { searchParams } = new URL(req.url);
    const url = searchParams.get('url');
    if (!url) return fail('url query param required.');

    // Data URLs (base64) — nothing to delete from disk
    if (url.startsWith('data:')) {
      return NextResponse.json({ success: true, message: 'File removed.' });
    }

    // Parse /uploads/{folder}/{filename} from the URL
    const match = url.match(/\/uploads\/(images|videos|documents)\/([^/?#]+)/);
    if (!match) return fail('Cannot parse file path from URL.');

    const [, folder, filename] = match;

    // Security: no path traversal
    if (!/^(images|videos|documents)$/.test(folder) || filename.includes('..') || filename.includes('/')) {
      return fail('Invalid path.');
    }

    const filePath = join(process.cwd(), 'public', 'uploads', folder, filename);
    if (existsSync(filePath)) {
      await unlink(filePath);
    }

    return NextResponse.json({ success: true, message: 'File deleted.' });
  } catch (e) {
    return err500(e);
  }
}
