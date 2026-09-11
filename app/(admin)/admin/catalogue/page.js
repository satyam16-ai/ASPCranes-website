'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import adminApi from '@/lib/adminApi';
import toast from 'react-hot-toast';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import {
  BookOpen, Upload, Eye, Download, Trash2, CheckCircle,
  Archive, X, Loader2, ExternalLink, Copy, Printer,
  FileText, Clock, User, HardDrive, Shield, RefreshCw,
  BarChart2, AlertTriangle, Plus, ChevronDown, ChevronUp,
  QrCode, Star,
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────
const PERMANENT_URL = 'https://aspcranes.com/cateloge';

function fmtSize(bytes) {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

// ─── Confirm Modal ────────────────────────────────────────────────────────────
function ConfirmModal({ open, title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onCancel, loading }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
      onClick={e => e.target === e.currentTarget && onCancel()}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: danger ? 'rgba(239,68,68,0.15)' : 'rgba(59,130,246,0.15)' }}>
            <AlertTriangle className="w-5 h-5" style={{ color: danger ? '#ef4444' : '#60a5fa' }} />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">{title}</h3>
            <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button onClick={onCancel} className="btn-secondary" disabled={loading}>Cancel</button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={danger ? 'btn-danger' : 'btn-primary'}
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : confirmLabel}
          </button>
        </div>
      </motion.div>
    </div>
  );
}

// ─── QR Section ───────────────────────────────────────────────────────────────
function QRSection() {
  const canvasRef = useRef(null);
  const [copied, setCopied] = useState(false);

  const copyURL = () => {
    navigator.clipboard.writeText(PERMANENT_URL).then(() => {
      setCopied(true);
      toast.success('URL copied!');
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const downloadPNG = () => {
    // Find canvas rendered by QRCodeCanvas
    const canvas = document.querySelector('#qr-canvas-el canvas') || document.querySelector('#qr-canvas-el');
    if (!canvas) return toast.error('QR canvas not found');
    const link = document.createElement('a');
    link.download = 'asp-cranes-catalogue-qr.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    toast.success('QR PNG downloaded!');
  };

  const downloadSVG = () => {
    const svg = document.querySelector('#qr-svg-el svg');
    if (!svg) return toast.error('QR SVG not found');
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'asp-cranes-catalogue-qr.svg';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('QR SVG downloaded!');
  };

  const printQR = () => {
    const svg = document.querySelector('#qr-svg-el svg');
    if (!svg) return toast.error('QR not ready');
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const win = window.open('', '_blank', 'width=500,height=600');
    win.document.write(`
      <!DOCTYPE html><html><head>
      <title>ASP Cranes QR Code</title>
      <style>
        body { margin: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 100vh; font-family: sans-serif; background: #fff; padding: 2rem; }
        .logo { font-size: 1.5rem; font-weight: 900; color: #dc2626; margin-bottom: 0.5rem; }
        .sub  { font-size: 0.8rem; color: #64748b; margin-bottom: 2rem; letter-spacing: 0.1em; text-transform: uppercase; }
        svg   { width: 260px; height: 260px; }
        .url  { margin-top: 1.5rem; font-size: 0.85rem; color: #374151; font-weight: 600; }
        .note { margin-top: 0.5rem; font-size: 0.7rem; color: #9ca3af; }
        @media print { body { margin: 0; } }
      </style>
      </head><body>
      <div class="logo">ASP Cranes</div>
      <div class="sub">Scan to view catalogue</div>
      ${svgStr}
      <div class="url">${PERMANENT_URL}</div>
      <div class="note">Scan with any camera or QR scanner</div>
      <script>window.onload = () => { window.print(); window.close(); }<\/script>
      </body></html>
    `);
    win.document.close();
  };

  return (
    <div className="admin-card space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(14,165,233,0.15)', border: '1px solid rgba(14,165,233,0.3)' }}>
            <QrCode className="w-5 h-5" style={{ color: '#0ea5e9' }} />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Permanent QR Code</h2>
            <p className="text-xs" style={{ color: '#64748b' }}>Generated once — valid permanently</p>
          </div>
        </div>
        {/* PERMANENT badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)' }}>
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-bold" style={{ color: '#4ade80', letterSpacing: '0.08em' }}>PERMANENT</span>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* QR Preview */}
        <div className="flex flex-col items-center gap-4 flex-shrink-0">
          {/* SVG (for download/print) — visible */}
          <div id="qr-svg-el" className="p-4 rounded-2xl"
            style={{ background: '#fff', border: '1px solid rgba(255,255,255,0.1)' }}>
            <QRCodeSVG
              value={PERMANENT_URL}
              size={200}
              level="H"
              includeMargin={true}
              style={{ display: 'block' }}
            />
          </div>
          {/* Canvas (hidden, used for PNG download) */}
          <div id="qr-canvas-el" style={{ display: 'none' }}>
            <QRCodeCanvas
              value={PERMANENT_URL}
              size={600}
              level="H"
              includeMargin={true}
            />
          </div>
          <p className="text-xs text-center" style={{ color: '#475569' }}>
            Error correction: H (30%) • Print-ready
          </p>
        </div>

        {/* URL + Actions */}
        <div className="flex-1 space-y-4 w-full">
          {/* Permanent URL */}
          <div>
            <p className="admin-label">Permanent Catalogue URL</p>
            <div className="flex items-center gap-2 p-3 rounded-xl"
              style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(51,65,85,0.5)' }}>
              <span className="flex-1 text-sm font-mono text-white break-all">{PERMANENT_URL}</span>
              <button onClick={copyURL} className="btn-ghost p-1.5 flex-shrink-0" title="Copy URL">
                {copied
                  ? <CheckCircle className="w-4 h-4 text-green-400" />
                  : <Copy className="w-4 h-4" />
                }
              </button>
              <a href={PERMANENT_URL} target="_blank" rel="noopener noreferrer"
                className="btn-ghost p-1.5 flex-shrink-0" title="Open URL">
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Info note */}
          <div className="p-3 rounded-xl"
            style={{ background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)' }}>
            <p className="text-xs" style={{ color: '#7dd3fc', lineHeight: '1.6' }}>
              <strong>QR Architecture:</strong> This QR code always points to <code className="font-mono">/cateloge</code>.
              When you activate a new catalogue PDF, the public URL automatically serves the new PDF.
              The QR code itself <strong>never needs to be reprinted</strong>.
            </p>
          </div>

          {/* Download / Print actions */}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={downloadPNG} className="btn-secondary flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button onClick={downloadSVG} className="btn-secondary flex items-center justify-center gap-2">
              <Download className="w-4 h-4" /> Download SVG
            </button>
            <button onClick={printQR} className="btn-secondary flex items-center justify-center gap-2">
              <Printer className="w-4 h-4" /> Print QR
            </button>
            <button onClick={copyURL} className="btn-secondary flex items-center justify-center gap-2">
              <Copy className="w-4 h-4" /> {copied ? 'Copied!' : 'Copy URL'}
            </button>
          </div>

          {/* Immutability notice */}
          <div className="flex items-start gap-2 p-3 rounded-xl"
            style={{ background: 'rgba(234,179,8,0.06)', border: '1px solid rgba(234,179,8,0.2)' }}>
            <Shield className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: '#facc15' }} />
            <p className="text-xs" style={{ color: '#fbbf24', lineHeight: '1.6' }}>
              The destination URL is a <strong>system constant</strong> and cannot be changed from the admin panel.
              Manage the active catalogue PDF below — the QR destination stays permanent.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Upload Section ───────────────────────────────────────────────────────────
function UploadSection({ onUploaded }) {
  const [dragging, setDragging]     = useState(false);
  const [file, setFile]             = useState(null);
  const [uploading, setUploading]   = useState(false);
  const [progress, setProgress]     = useState(0);
  const [form, setForm]             = useState({ title: '', version: '', description: '', activateNow: true });
  const [showForm, setShowForm]     = useState(false);
  const inputRef                    = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Only PDF files are allowed');
      return;
    }
    if (f.size > 52428800) {
      toast.error('File too large. Maximum 50 MB.');
      return;
    }
    setFile(f);
    setShowForm(true);
    // Pre-fill title from filename
    const name = f.name.replace(/\.pdf$/i, '').replace(/[-_]/g, ' ');
    setForm(p => ({ ...p, title: p.title || name }));
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files?.[0];
    handleFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    if (!form.title.trim()) { toast.error('Title is required'); return; }
    setUploading(true);
    setProgress(10);

    try {
      // Step 1: Upload PDF
      const fd = new FormData();
      fd.append('file', file);
      const uploadRes = await adminApi.post('/catalogues/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded * 80) / e.total);
          setProgress(10 + pct);
        },
      });
      setProgress(90);

      // Step 2: Create catalogue record
      const { fileName, originalName, fileUrl, fileSize, mimeType } = uploadRes.data.data;
      const catalogueRes = await adminApi.post('/catalogues', {
        title: form.title.trim(),
        version: form.version.trim(),
        description: form.description.trim(),
        fileName, originalName, fileUrl, fileSize, mimeType,
        activateNow: form.activateNow,
      });
      setProgress(100);

      toast.success(form.activateNow
        ? '✅ Catalogue uploaded and activated!'
        : '✅ Catalogue uploaded (not yet active)');

      setFile(null);
      setShowForm(false);
      setForm({ title: '', version: '', description: '', activateNow: true });
      if (inputRef.current) inputRef.current.value = '';
      onUploaded(catalogueRes.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed. Existing catalogue unchanged.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="admin-card space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'rgba(220,38,38,0.15)', border: '1px solid rgba(220,38,38,0.3)' }}>
          <Upload className="w-5 h-5 text-red-400" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">Upload New Catalogue</h2>
          <p className="text-xs" style={{ color: '#64748b' }}>PDF only · Max 50 MB · Existing catalogue stays active until you activate the new one</p>
        </div>
      </div>

      {/* Drop zone */}
      {!file && (
        <div
          onDragOver={e => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="rounded-xl border-2 border-dashed p-8 flex flex-col items-center gap-3 cursor-pointer transition-all"
          style={{
            borderColor: dragging ? '#ef4444' : 'rgba(51,65,85,0.7)',
            background: dragging ? 'rgba(220,38,38,0.05)' : 'rgba(15,23,42,0.4)',
          }}>
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(51,65,85,0.5)' }}>
            <FileText className="w-7 h-7" style={{ color: '#475569' }} />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-white">Drag & drop PDF here</p>
            <p className="text-xs mt-1" style={{ color: '#64748b' }}>or click to browse</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={e => handleFile(e.target.files?.[0])}
          />
        </div>
      )}

      {/* File selected + form */}
      {file && (
        <div className="space-y-4">
          {/* File info */}
          <div className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)' }}>
            <FileText className="w-5 h-5 text-green-400 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{file.name}</p>
              <p className="text-xs" style={{ color: '#64748b' }}>{fmtSize(file.size)}</p>
            </div>
            <button onClick={() => { setFile(null); setShowForm(false); if (inputRef.current) inputRef.current.value = ''; }}
              className="btn-ghost p-1.5">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Metadata form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="admin-label">Catalogue Title *</label>
              <input className="admin-input" value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                placeholder="e.g. ASP Cranes Catalogue 2026" />
            </div>
            <div>
              <label className="admin-label">Version</label>
              <input className="admin-input" value={form.version}
                onChange={e => setForm(p => ({ ...p, version: e.target.value }))}
                placeholder="e.g. 2026" />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <input className="admin-input" value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Short note (optional)" />
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl"
                style={{ background: 'rgba(14,165,233,0.06)', border: '1px solid rgba(14,165,233,0.15)' }}>
                <input
                  type="checkbox"
                  checked={form.activateNow}
                  onChange={e => setForm(p => ({ ...p, activateNow: e.target.checked }))}
                  className="w-4 h-4 accent-red-500"
                />
                <div>
                  <p className="text-sm font-medium text-white">Activate immediately</p>
                  <p className="text-xs" style={{ color: '#64748b' }}>
                    Make this the public catalogue now. The previous catalogue will be archived.
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Upload progress */}
          {uploading && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs" style={{ color: '#64748b' }}>
                <span>Uploading…</span>
                <span>{progress}%</span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: '#1e293b' }}>
                <div className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${progress}%`, background: 'linear-gradient(90deg,#dc2626,#ef4444)' }} />
              </div>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => { setFile(null); setShowForm(false); if (inputRef.current) inputRef.current.value = ''; }}
              className="btn-secondary" disabled={uploading}>Cancel</button>
            <button onClick={handleUpload} className="btn-primary" disabled={uploading}>
              {uploading
                ? <><Loader2 className="w-4 h-4 animate-spin" />Uploading…</>
                : <><Upload className="w-4 h-4" />Upload{form.activateNow ? ' & Activate' : ''}</>
              }
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Active Catalogue Card ─────────────────────────────────────────────────────
function ActiveCatalogueCard({ catalogue, onActivate, onArchive, onDelete, onUpdate }) {
  const [editMode, setEditMode]   = useState(false);
  const [form, setForm]           = useState({ title: '', version: '', description: '' });
  const [saving, setSaving]       = useState(false);

  // Reset edit form whenever the catalogue prop changes
  useEffect(() => {
    if (catalogue) {
      setForm({
        title:       catalogue.title       || '',
        version:     catalogue.version     || '',
        description: catalogue.description || '',
      });
    }
  }, [catalogue]);

  const startEdit = () => {
    setForm({
      title:       catalogue?.title       || '',
      version:     catalogue?.version     || '',
      description: catalogue?.description || '',
    });
    setEditMode(true);
  };

  if (!catalogue) return (
    <div className="admin-card flex flex-col items-center justify-center py-12 text-center gap-3">
      <FileText className="w-10 h-10" style={{ color: '#334155' }} />
      <p className="text-sm font-medium" style={{ color: '#475569' }}>No active catalogue</p>
      <p className="text-xs" style={{ color: '#334155' }}>Upload a PDF above and activate it</p>
    </div>
  );

  const saveEdit = async () => {
    setSaving(true);
    try {
      const res = await adminApi.put(`/catalogues/${catalogue._id}`, {
        title: form.title, version: form.version, description: form.description,
      });
      onUpdate(res.data.data);
      setEditMode(false);
      toast.success('Catalogue updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  if (!catalogue) return (
    <div className="admin-card flex flex-col items-center justify-center py-12 text-center gap-3">
      <FileText className="w-10 h-10" style={{ color: '#334155' }} />
      <p className="text-sm font-medium" style={{ color: '#475569' }}>No active catalogue</p>
      <p className="text-xs" style={{ color: '#334155' }}>Upload a PDF above and activate it</p>
    </div>
  );

  return (
    <div className="admin-card space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: 'rgba(34,197,94,0.15)', border: '1px solid rgba(34,197,94,0.3)' }}>
            <FileText className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Current Active Catalogue</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs font-bold" style={{ color: '#4ade80' }}>ACTIVE — Public</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {!editMode && (
            <button onClick={startEdit} className="btn-secondary text-xs">Edit Info</button>
          )}
          <a href={catalogue.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary text-xs flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" /> View PDF
          </a>
          <a href={catalogue.fileUrl} download className="btn-secondary text-xs flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Download
          </a>
        </div>
      </div>

      {/* Edit form */}
      {editMode ? (
        <div className="space-y-3 p-4 rounded-xl" style={{ background: 'rgba(15,23,42,0.5)', border: '1px solid rgba(51,65,85,0.4)' }}>
          <div>
            <label className="admin-label">Title</label>
            <input className="admin-input" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="admin-label">Version</label>
              <input className="admin-input" value={form.version} onChange={e => setForm(p => ({ ...p, version: e.target.value }))} />
            </div>
            <div>
              <label className="admin-label">Description</label>
              <input className="admin-input" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setEditMode(false)} className="btn-secondary" disabled={saving}>Cancel</button>
            <button onClick={saveEdit} className="btn-primary" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : (
        /* Catalogue details */
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { label: 'Title',        value: catalogue.title,                          icon: FileText },
            { label: 'Version',      value: catalogue.version || '—',                 icon: Star },
            { label: 'File',         value: catalogue.originalName,                   icon: FileText },
            { label: 'Size',         value: fmtSize(catalogue.fileSize),              icon: HardDrive },
            { label: 'Uploaded',     value: fmtDate(catalogue.createdAt),             icon: Clock },
            { label: 'Uploaded By',  value: catalogue.uploadedBy?.name || '—',        icon: User },
            { label: 'Activated',    value: fmtDate(catalogue.publishedAt),           icon: CheckCircle },
            { label: 'Last Updated', value: fmtDateTime(catalogue.updatedAt),         icon: RefreshCw },
            { label: 'Total Views',  value: catalogue.viewCount?.toLocaleString() || '0', icon: BarChart2 },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="p-3 rounded-xl"
              style={{ background: 'rgba(15,23,42,0.6)', border: '1px solid rgba(51,65,85,0.3)' }}>
              <p className="text-[10px] font-bold uppercase tracking-wider mb-1" style={{ color: '#475569' }}>
                {label}
              </p>
              <p className="text-sm font-medium text-white truncate">{value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── History Table ─────────────────────────────────────────────────────────────
function HistoryTable({ catalogues, activeCatalogueId, onActivate, onDelete, loading }) {
  const archived = catalogues.filter(c => !c.isActive);

  if (loading) return (
    <div className="admin-card flex items-center justify-center py-10">
      <Loader2 className="w-7 h-7 text-red-400 animate-spin" />
    </div>
  );

  return (
    <div className="admin-card overflow-hidden p-0">
      <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(51,65,85,0.4)' }}>
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Archive className="w-5 h-5" style={{ color: '#64748b' }} />
          Catalogue History
          <span className="badge badge-blue ml-1">{archived.length} archived</span>
        </h2>
      </div>

      {archived.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
          <Archive className="w-10 h-10" style={{ color: '#1e293b' }} />
          <p className="text-sm" style={{ color: '#475569' }}>No archived catalogues yet</p>
          <p className="text-xs" style={{ color: '#334155' }}>Previous catalogues will appear here after activation of a new one</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th className="table-header">Version / Title</th>
                <th className="table-header">File</th>
                <th className="table-header">Size</th>
                <th className="table-header">Uploaded</th>
                <th className="table-header">By</th>
                <th className="table-header">Status</th>
                <th className="table-header text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {archived.map(cat => (
                <tr key={cat._id} className="hover:bg-slate-700/20 transition-colors">
                  <td className="table-cell">
                    <p className="text-white text-sm font-medium">{cat.title}</p>
                    {cat.version && <p className="text-xs" style={{ color: '#475569' }}>v{cat.version}</p>}
                  </td>
                  <td className="table-cell">
                    <p className="text-xs max-w-[160px] truncate" style={{ color: '#94a3b8' }}>{cat.originalName}</p>
                  </td>
                  <td className="table-cell">
                    <span className="text-xs" style={{ color: '#64748b' }}>{fmtSize(cat.fileSize)}</span>
                  </td>
                  <td className="table-cell">
                    <span className="text-xs" style={{ color: '#64748b' }}>{fmtDate(cat.createdAt)}</span>
                  </td>
                  <td className="table-cell">
                    <span className="text-xs" style={{ color: '#64748b' }}>{cat.uploadedBy?.name || '—'}</span>
                  </td>
                  <td className="table-cell">
                    <span className="badge badge-yellow">ARCHIVED</span>
                  </td>
                  <td className="table-cell text-right">
                    <div className="flex items-center justify-end gap-2">
                      <a href={cat.fileUrl} target="_blank" rel="noopener noreferrer"
                        className="btn-ghost p-1.5" title="View PDF">
                        <Eye className="w-4 h-4" />
                      </a>
                      <button onClick={() => onActivate(cat)} className="btn-ghost p-1.5" title="Re-activate">
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      </button>
                      <button onClick={() => onDelete(cat)} className="btn-danger p-1.5" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function CataloguePage() {
  const [catalogues, setCatalogues]   = useState([]);
  const [loading, setLoading]         = useState(true);
  const [confirm, setConfirm]         = useState(null); // { type, item }
  const [confirmLoading, setConfirmLoading] = useState(false);

  const activeCatalogue = catalogues.find(c => c.isActive) || null;

  const fetchCatalogues = useCallback(async () => {
    try {
      const res = await adminApi.get('/catalogues');
      setCatalogues(res.data.data || []);
    } catch {
      toast.error('Failed to load catalogues');
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchCatalogues(); }, [fetchCatalogues]);

  // Called after new upload
  const handleUploaded = (newCatalogue) => {
    setCatalogues(prev => {
      let updated = prev.map(c => newCatalogue.isActive ? { ...c, isActive: false } : c);
      return [newCatalogue, ...updated];
    });
  };

  // Update single item in state
  const handleUpdate = (updated) => {
    setCatalogues(prev => prev.map(c => c._id === updated._id ? updated : c));
  };

  // Activate
  const confirmActivate = (cat) => setConfirm({ type: 'activate', item: cat });
  const doActivate = async () => {
    setConfirmLoading(true);
    try {
      const res = await adminApi.put(`/catalogues/${confirm.item._id}`, { activateNow: true });
      setCatalogues(prev => prev.map(c => ({
        ...c,
        isActive: c._id === confirm.item._id,
        ...(c._id === confirm.item._id ? res.data.data : {}),
      })));
      toast.success('Catalogue activated!');
      setConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Activation failed');
    }
    setConfirmLoading(false);
  };

  // Delete
  const confirmDelete = (cat) => setConfirm({ type: 'delete', item: cat });
  const doDelete = async () => {
    setConfirmLoading(true);
    try {
      await adminApi.delete(`/catalogues/${confirm.item._id}`);
      setCatalogues(prev => prev.filter(c => c._id !== confirm.item._id));
      toast.success('Catalogue deleted');
      setConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
    setConfirmLoading(false);
  };

  const handleConfirm = () => {
    if (confirm?.type === 'activate') doActivate();
    else if (confirm?.type === 'delete') doDelete();
  };

  const confirmConfig = confirm ? {
    activate: {
      title: 'Activate This Catalogue?',
      message: `"${confirm.item?.title}" will become the public catalogue. The current active catalogue will be archived. The permanent QR URL remains unchanged.`,
      confirmLabel: 'Activate',
      danger: false,
    },
    delete: {
      title: 'Delete This Catalogue?',
      message: `"${confirm.item?.title}" and its PDF file will be permanently deleted. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    },
  }[confirm?.type] : null;

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-red-400" />
              Catalogue & QR Management
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">
              Manage the public ASP Cranes catalogue and permanent QR code
            </p>
          </div>
          <div className="flex items-center gap-2">
            <a href={PERMANENT_URL} target="_blank" rel="noopener noreferrer"
              className="btn-secondary text-xs flex items-center gap-1.5">
              <ExternalLink className="w-3.5 h-3.5" /> View Public Catalogue
            </a>
          </div>
        </div>
      </motion.div>

      {/* Analytics strip */}
      {activeCatalogue && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Active Version', value: activeCatalogue.version || '—', icon: Star,      color: '#eab308' },
            { label: 'Total Views',    value: activeCatalogue.viewCount?.toLocaleString() || '0', icon: BarChart2, color: '#0ea5e9' },
            { label: 'File Size',      value: fmtSize(activeCatalogue.fileSize),              icon: HardDrive, color: '#8b5cf6' },
            { label: 'Last Viewed',    value: fmtDate(activeCatalogue.lastViewedAt),           icon: Clock,     color: '#10b981' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="p-3 rounded-xl flex items-center gap-3"
              style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(51,65,85,0.5)' }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: color + '20', border: `1px solid ${color}30` }}>
                <Icon className="w-4 h-4" style={{ color }} />
              </div>
              <div>
                <p className="text-base font-black text-white">{value}</p>
                <p className="text-[10px]" style={{ color: '#64748b' }}>{label}</p>
              </div>
            </div>
          ))}
        </motion.div>
      )}

      {/* QR Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
        <QRSection />
      </motion.div>

      {/* Upload Section */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <UploadSection onUploaded={handleUploaded} />
      </motion.div>

      {/* Active Catalogue Card */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
        {loading ? (
          <div className="admin-card flex items-center justify-center py-10">
            <Loader2 className="w-7 h-7 text-red-400 animate-spin" />
          </div>
        ) : (
          <ActiveCatalogueCard
            catalogue={activeCatalogue}
            onActivate={confirmActivate}
            onDelete={confirmDelete}
            onUpdate={handleUpdate}
          />
        )}
      </motion.div>

      {/* History */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <HistoryTable
          catalogues={catalogues}
          activeCatalogueId={activeCatalogue?._id}
          onActivate={confirmActivate}
          onDelete={confirmDelete}
          loading={loading}
        />
      </motion.div>

      {/* Confirm Modal */}
      <ConfirmModal
        open={!!confirm}
        title={confirmConfig?.title}
        message={confirmConfig?.message}
        confirmLabel={confirmConfig?.confirmLabel}
        danger={confirmConfig?.danger}
        loading={confirmLoading}
        onConfirm={handleConfirm}
        onCancel={() => !confirmLoading && setConfirm(null)}
      />
    </div>
  );
}
