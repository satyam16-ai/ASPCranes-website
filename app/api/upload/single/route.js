import { requireAuth, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join, extname } from 'path';
import crypto from 'crypto';

// Next.js App Router handles multipart/form-data via request.formData() natively.
// No bodyParser config needed — that was Pages Router syntax.

const ALLOWED_EXTS  = /\.(jpeg|jpg|png|gif|webp|svg|mp4|webm|mov|pdf|doc|docx)$/i;
const ALLOWED_MIMES = /^(image\/|video\/)/;
const DOC_MIMES     = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const MAX_SIZE      = parseInt(process.env.MAX_FILE_SIZE || '10485760'); // 10 MB

function folderFor(mimetype) {
  if (mimetype.startsWith('image/')) return 'images';
  if (mimetype.startsWith('video/')) return 'videos';
  return 'documents';
}

function typeFor(folder) {
  if (folder === 'images')    return 'image';
  if (folder === 'videos')    return 'video';
  return 'document';
}

// POST /api/upload/single
export async function POST(req) {
  try {
    await requireAuth(req);
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');

    if (!file || typeof file === 'string')
      return fail('No file uploaded. Check Content-Type is multipart/form-data.');

    const originalName = file.name || 'upload';
    const ext          = extname(originalName).toLowerCase();
    const mimetype     = file.type || '';

    const isAllowed =
      ALLOWED_EXTS.test(ext) &&
      (ALLOWED_MIMES.test(mimetype) || DOC_MIMES.includes(mimetype));

    if (!isAllowed)
      return fail('Invalid file type. Allowed: images, videos, PDFs, Word docs.');

    const arrayBuffer = await file.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);

    if (buffer.byteLength > MAX_SIZE)
      return fail(`File too large. Max size is ${MAX_SIZE / 1024 / 1024}MB.`);

    const folder   = folderFor(mimetype);
    const unique   = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const filename = `${unique}${ext}`;

    // Save to public/uploads/{folder}/ — Next.js serves public/ as static files
    const uploadDir = join(process.cwd(), 'public', 'uploads', folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, filename), buffer);

    // URL is relative — works on any domain (same-origin)
    const url = `/uploads/${folder}/${filename}`;

    return NextResponse.json({
      success:  true,
      message:  'File uploaded successfully',
      data: {
        filename,
        originalname: originalName,
        mimetype,
        size: buffer.byteLength,
        type: typeFor(folder),
        folder,
        url,
      },
    });
  } catch (e) {
    return err500(e);
  }
}
