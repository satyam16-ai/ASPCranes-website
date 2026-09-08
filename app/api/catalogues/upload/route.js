// POST /api/catalogues/upload — Admin: upload a catalogue PDF
// Dedicated upload endpoint — PDF only, strict validation.
// Returns { success, data: { fileName, originalName, fileUrl, fileSize, mimeType } }
// Then the client POSTs to /api/catalogues to create the catalogue record.

import { requireAuth, fail, err500 } from '@/lib/apiHelpers';
import { NextResponse } from 'next/server';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { join, extname } from 'path';
import crypto from 'crypto';

const PDF_EXT   = /\.pdf$/i;
const PDF_MIMES = ['application/pdf', 'application/x-pdf', 'binary/octet-stream'];
// PDF magic bytes: %PDF
const PDF_MAGIC = Buffer.from([0x25, 0x50, 0x44, 0x46]); // %PDF

const MAX_SIZE = parseInt(process.env.MAX_FILE_SIZE || '52428800'); // 50 MB for PDFs

// POST /api/catalogues/upload
export async function POST(req) {
  // ── Auth ────────────────────────────────────────────────────────────────────
  try {
    await requireAuth(req);
  } catch (e) {
    if (e instanceof NextResponse) return e;
    return err500(e);
  }

  try {
    const formData    = await req.formData();
    const file        = formData.get('file');

    if (!file || typeof file === 'string')
      return fail('No file uploaded.');

    const originalName = file.name || 'catalogue.pdf';
    const ext          = extname(originalName).toLowerCase();
    const mimetype     = file.type || '';

    // ── Extension check ────────────────────────────────────────────────────────
    if (!PDF_EXT.test(ext))
      return fail('Only PDF files are allowed. Please upload a .pdf file.');

    // ── MIME type check (allow octet-stream as some browsers send that) ────────
    const mimeOk = PDF_MIMES.includes(mimetype) || mimetype === '' || mimetype === 'application/octet-stream';
    if (!mimeOk)
      return fail(`Invalid file type: "${mimetype}". Only PDF is accepted.`);

    const arrayBuffer = await file.arrayBuffer();
    const buffer      = Buffer.from(arrayBuffer);

    // ── Size check ────────────────────────────────────────────────────────────
    if (buffer.byteLength > MAX_SIZE)
      return fail(`File too large. Maximum allowed size is ${MAX_SIZE / 1024 / 1024} MB.`);

    if (buffer.byteLength < 4)
      return fail('File appears to be empty or corrupt.');

    // ── Magic bytes check (%PDF) ──────────────────────────────────────────────
    if (!buffer.slice(0, 4).equals(PDF_MAGIC))
      return fail('File does not appear to be a valid PDF (magic bytes mismatch). Please upload a proper PDF file.');

    // ── Save to public/uploads/documents/ ────────────────────────────────────
    const unique   = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    const fileName = `${unique}.pdf`;
    const uploadDir = join(process.cwd(), 'public', 'uploads', 'documents');
    await mkdir(uploadDir, { recursive: true });
    await writeFile(join(uploadDir, fileName), buffer);

    const fileUrl = `/uploads/documents/${fileName}`;

    return NextResponse.json({
      success: true,
      message: 'PDF uploaded successfully',
      data: {
        fileName,
        originalName,
        fileUrl,
        fileSize: buffer.byteLength,
        mimeType: 'application/pdf',
      },
    });
  } catch (e) {
    return err500(e);
  }
}
