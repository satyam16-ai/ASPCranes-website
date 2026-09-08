import mongoose from 'mongoose';

// ─── Catalogue Schema ─────────────────────────────────────────────────────────
// Stores metadata for each uploaded catalogue PDF.
// Only ONE catalogue can be active (isActive: true) at any time.
// The permanent public route /cateloge resolves to whichever record has isActive=true.
// QR code always points to /cateloge — never to the PDF filename directly.

const catalogueSchema = new mongoose.Schema(
  {
    // ── Metadata ───────────────────────────────────────────────────────────────
    title:       { type: String, required: true, trim: true },
    version:     { type: String, trim: true, default: '' },         // e.g. "2026"
    description: { type: String, default: '' },

    // ── PDF file info ──────────────────────────────────────────────────────────
    fileName:    { type: String, required: true },                   // stored filename
    originalName:{ type: String, required: true },                   // user's original filename
    fileUrl:     { type: String, required: true },                   // /uploads/documents/xxx.pdf
    fileSize:    { type: Number, default: 0 },                       // bytes
    mimeType:    { type: String, default: 'application/pdf' },

    // ── Status ─────────────────────────────────────────────────────────────────
    // isActive = true  →  this is the CURRENT public catalogue
    // isActive = false →  archived
    isActive:    { type: Boolean, default: false },
    publishedAt: { type: Date, default: null },

    // ── Upload audit ──────────────────────────────────────────────────────────
    uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // ── Analytics (lightweight, privacy-conscious) ────────────────────────────
    viewCount:   { type: Number, default: 0 },
    lastViewedAt:{ type: Date, default: null },
  },
  { timestamps: true }
);

// ─── Only one active catalogue at a time ──────────────────────────────────────
// When a catalogue is set to isActive=true, all others are archived automatically
// at the application layer (not enforced here to avoid race conditions).
// Index for fast active lookup:
catalogueSchema.index({ isActive: 1 });
catalogueSchema.index({ createdAt: -1 });

const Catalogue = mongoose.models.Catalogue || mongoose.model('Catalogue', catalogueSchema);
export default Catalogue;
