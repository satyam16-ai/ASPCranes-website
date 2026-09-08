import { requireAuth, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
import crypto from 'crypto';

// Next.js App Router handles multipart/form-data via request.formData() natively.

const ALLOWED_EXTS  = /\.(jpeg|jpg|png|gif|webp|svg|mp4|webm|mov|pdf|doc|docx)$/i;
const ALLOWED_MIMES = /^(image\/|video\/)/;
const DOC_MIMES     = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_SIZE      = parseInt(process.env.MAX_FILE_SIZE || '10485760');
const MAX_FILES     = 20;

function folderFor(mimetype) {
  if (mimetype.startsWith('image/')) return 'images';
  if (mimetype.startsWith('video/')) return 'videos';
  return 'documents';
}
function typeFor(folder) {
  return folder === 'images' ? 'image' : folder === 'videos' ? 'video' : 'document';
}

// POST /api/upload/multiple
export async function POST(req) {
  try {
    await requireAuth(req);
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }

  try {
    const formData = await req.formData();
    const files    = formData.getAll('files');

    if (!files.length) return fail('No files uploaded.');
    if (files.length > MAX_FILES) return fail(`Maximum ${MAX_FILES} files allowed.`);

    const results = [];

    for (const file of files) {
      if (typeof file === 'string') continue;

      const originalName = file.name || 'upload';
      const ext          = extname(originalName).toLowerCase();
      const mimetype     = file.type || '';

      const isAllowed =
        ALLOWED_EXTS.test(ext) &&
        (ALLOWED_MIMES.test(mimetype) || DOC_MIMES.includes(mimetype));

      if (!isAllowed) {
        results.push({ originalname: originalName, status: 'rejected', reason: 'Invalid file type' });
        continue;
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer      = Buffer.from(arrayBuffer);

      if (buffer.byteLength > MAX_SIZE) {
        results.push({ originalname: originalName, status: 'rejected', reason: 'File too large' });
        continue;
      }

      const folder   = folderFor(mimetype);
      const unique   = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
      const filename = `${unique}${ext}`;

      const uploadDir = join(process.cwd(), 'public', 'uploads', folder);
      await mkdir(uploadDir, { recursive: true });
      await writeFile(join(uploadDir, filename), buffer);

      const url = `/uploads/${folder}/${filename}`;
      results.push({
        filename, originalname: originalName, mimetype,
        size: buffer.byteLength, type: typeFor(folder), folder, url,
        status: 'uploaded',
      });
    }

    const uploaded = results.filter((r) => r.status === 'uploaded');
    if (!uploaded.length) return fail('No valid files were uploaded.');

    return NextResponse.json({ success: true, message: 'Files uploaded', data: results });
  } catch (e) {
    return err500(e);
  }
}
