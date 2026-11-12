'use client';
import { useState, useEffect, useCallback } from 'react';
import adminApi from '@/lib/adminApi';
import toast from 'react-hot-toast';
import {
  Phone, Search, Trash2, CheckCircle, Mail, Loader2, Eye,
  Send, X, Users, RefreshCw, MailOpen, CheckSquare,
  Square, AlertCircle, Clock, MessageSquare, ChevronDown,
} from 'lucide-react';

// ─── Compose Email Modal ──────────────────────────────────────────────────────
function ComposeModal({ mode, contact, selectedContacts, allContacts, onClose, onSent }) {
  const isBulk = mode === 'bulk';
  const defaultTo = isBulk
    ? selectedContacts.map(c => c.email).join(', ')
    : contact?.email || '';

  const [form, setForm] = useState({
    from: '',
    subject: isBulk ? '' : `Re: ${contact?.inquiry || 'Your Enquiry'} — ASP Cranes`,
    body: isBulk
      ? `Dear [Name],\n\nThank you for your interest in ASP Cranes.\n\n`
      : `Dear ${contact?.name || ''},\n\nThank you for reaching out to ASP Cranes.\n\n`,
    cc: '',
    bcc: '',
  });
  const [sending, setSending] = useState(false);

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const send = async () => {
    if (!form.subject.trim() || !form.body.trim()) {
      toast.error('Subject and body are required.');
      return;
    }
    setSending(true);
    try {
      if (isBulk) {
        const ids = selectedContacts.map(c => c._id);
        await adminApi.post('/contact/bulk-email', {
          contactIds: ids,
          subject: form.subject,
          body: form.body,
          cc: form.cc,
          bcc: form.bcc,
          senderEmail: form.from,
        });
        toast.success(`Email sent to ${ids.length} contacts!`);
      } else {
        await adminApi.post(`/contact/${contact._id}/reply`, {
          subject: form.subject,
          body: form.body,
          cc: form.cc,
          bcc: form.bcc,
          fromEmail: form.from,
        });
        toast.success('Reply sent successfully!');
      }
      onSent();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-red-600/20 rounded-xl flex items-center justify-center">
              <Mail className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">
                {isBulk ? `Bulk Email — ${selectedContacts.length} Recipients` : `Reply to ${contact?.name}`}
              </h2>
              <p className="text-slate-400 text-xs">
                {isBulk ? selectedContacts.map(c => c.email).join(', ').slice(0, 60) + (selectedContacts.length > 2 ? '...' : '') : contact?.email}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-5 space-y-4">
          {/* From */}
          <div>
            <label className="admin-label">From (Sender Gmail)</label>
            <input name="from" value={form.from} onChange={handle}
              placeholder="yourname@gmail.com (leave blank to use default SMTP)"
              className="admin-input" />
          </div>

          {/* To */}
          <div>
            <label className="admin-label">To</label>
            <input value={defaultTo} readOnly className="admin-input opacity-60 cursor-not-allowed" />
          </div>

          {/* CC & BCC */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="admin-label">CC</label>
              <input name="cc" value={form.cc} onChange={handle}
                placeholder="cc@example.com"
                className="admin-input" />
            </div>
            <div>
              <label className="admin-label">BCC</label>
              <input name="bcc" value={form.bcc} onChange={handle}
                placeholder="bcc@example.com"
                className="admin-input" />
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="admin-label">Subject <span className="text-red-500">*</span></label>
            <input name="subject" value={form.subject} onChange={handle}
              placeholder="Email subject..."
              className="admin-input" />
          </div>

          {/* Body */}
          <div>
            <label className="admin-label">Message Body <span className="text-red-500">*</span></label>
            <textarea name="body" value={form.body} onChange={handle} rows={8}
              placeholder="Write your message..."
              className="admin-input resize-y min-h-[160px]" />
          </div>

          {/* Original message ref for replies */}
          {!isBulk && contact?.message && (
            <details className="bg-slate-900/50 rounded-xl border border-slate-700/40 p-3">
              <summary className="text-slate-400 text-xs cursor-pointer flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Original message
              </summary>
              <p className="text-slate-300 text-xs mt-2 leading-relaxed whitespace-pre-wrap">{contact.message}</p>
            </details>
          )}

          {/* Bulk recipient list */}
          {isBulk && (
            <details className="bg-slate-900/50 rounded-xl border border-slate-700/40 p-3">
              <summary className="text-slate-400 text-xs cursor-pointer flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> {selectedContacts.length} recipients
              </summary>
              <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                {selectedContacts.map(c => (
                  <p key={c._id} className="text-slate-300 text-xs flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                    {c.name} — {c.email}
                  </p>
                ))}
              </div>
            </details>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-5 border-t border-slate-700">
          <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm transition">
            Cancel
          </button>
          <button onClick={send} disabled={sending}
            className="btn-primary flex items-center gap-2 px-6">
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? 'Sending...' : isBulk ? `Send to ${selectedContacts.length}` : 'Send Reply'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Contacts Page ───────────────────────────────────────────────────────
export default function ContactsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | unread | replied | unreplied
  const [selected, setSelected] = useState(null);
  const [checked, setChecked] = useState(new Set()); // bulk selected ids
  const [compose, setCompose] = useState(null); // null | { mode: 'reply'|'bulk', contact? }
  const [smtpConfigured, setSmtpConfigured] = useState(null);

  const fetchContacts = useCallback(async () => {
    setLoading(true);
    try {
      const r = await adminApi.get('/contact');
      setItems(r.data.data || []);
    } catch { toast.error('Failed to load contacts'); }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchContacts();
    adminApi.get('/contact/check-smtp').then(r => setSmtpConfigured(r.data.configured)).catch(() => setSmtpConfigured(false));
  }, [fetchContacts]);

  const filtered = items.filter(i => {
    const matchSearch = !search ||
      i.name?.toLowerCase().includes(search.toLowerCase()) ||
      i.email?.toLowerCase().includes(search.toLowerCase()) ||
      i.inquiry?.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'unread') return !i.isRead;
    if (filter === 'replied') return i.isReplied;
    if (filter === 'unreplied') return !i.isReplied;
    return true;
  });

  const unread = items.filter(i => !i.isRead).length;
  const unreplied = items.filter(i => !i.isReplied).length;

  const markRead = async (item) => {
    if (item.isRead) return;
    try {
      const r = await adminApi.put(`/contact/${item._id}`, { isRead: true });
      setItems(prev => prev.map(i => i._id === item._id ? r.data.data : i));
    } catch { }
  };

  const handleSelect = (item) => {
    setSelected(item);
    markRead(item);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this enquiry?')) return;
    try {
      await adminApi.delete(`/contact/${id}`);
      setItems(prev => prev.filter(i => i._id !== id));
      if (selected?._id === id) setSelected(null);
      checked.delete(id);
      setChecked(new Set(checked));
      toast.success('Deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleBulkDelete = async () => {
    if (!checked.size || !confirm(`Delete ${checked.size} enquiries?`)) return;
    try {
      await adminApi.delete('/contact/bulk', { data: { ids: [...checked] } });
      setItems(prev => prev.filter(i => !checked.has(i._id)));
      setChecked(new Set());
      if (checked.has(selected?._id)) setSelected(null);
      toast.success(`${checked.size} deleted`);
    } catch { toast.error('Bulk delete failed'); }
  };

  const toggleCheck = (id, e) => {
    e.stopPropagation();
    const next = new Set(checked);
    next.has(id) ? next.delete(id) : next.add(id);
    setChecked(next);
  };

  const toggleAll = () => {
    if (checked.size === filtered.length) setChecked(new Set());
    else setChecked(new Set(filtered.map(i => i._id)));
  };

  const checkedContacts = items.filter(i => checked.has(i._id));

  return (
    <div className="animate-fade-in space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Phone className="w-5 h-5 text-teal-400" /> Contact Enquiries
            {unread > 0 && <span className="badge badge-red ml-1">{unread} new</span>}
          </h1>
          <p className="text-slate-400 text-xs">
            {items.length} total · {unreplied} unreplied
            {smtpConfigured === false && (
              <span className="text-orange-400 ml-2 flex items-center gap-1 inline-flex">
                <AlertCircle className="w-3 h-3" /> SMTP not configured
              </span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {checked.size > 0 && (
            <>
              <button onClick={() => setCompose({ mode: 'bulk' })}
                className="btn-primary text-xs flex items-center gap-1.5 px-3 py-2">
                <Mail className="w-3.5 h-3.5" /> Email {checked.size} Selected
              </button>
              <button onClick={handleBulkDelete}
                className="btn-danger text-xs flex items-center gap-1.5 px-3 py-2">
                <Trash2 className="w-3.5 h-3.5" /> Delete {checked.size}
              </button>
            </>
          )}
          <button onClick={fetchContacts} className="btn-ghost p-2" title="Refresh">
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, inquiry..."
            className="admin-input pl-9" />
        </div>
        <div className="flex gap-1.5">
          {[['all', 'All'], ['unread', 'Unread'], ['unreplied', 'Unreplied'], ['replied', 'Replied']].map(([val, label]) => (
            <button key={val} onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${filter === val ? 'bg-red-600 text-white' : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main layout */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* List */}
        <div className="lg:col-span-2 admin-card p-0 overflow-hidden">
          {/* Select all bar */}
          {filtered.length > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-700/40 bg-slate-800/50">
              <button onClick={toggleAll} className="text-slate-400 hover:text-white transition">
                {checked.size === filtered.length && filtered.length > 0
                  ? <CheckSquare className="w-4 h-4 text-teal-400" />
                  : <Square className="w-4 h-4" />}
              </button>
              <span className="text-slate-400 text-xs">{filtered.length} enquiries</span>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              <Phone className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="text-sm">No contacts found</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-700/40 max-h-[calc(100vh-280px)] overflow-y-auto">
              {filtered.map(item => (
                <div key={item._id}
                  onClick={() => handleSelect(item)}
                  className={`p-4 cursor-pointer hover:bg-slate-700/30 transition-colors ${selected?._id === item._id ? 'bg-slate-700/40 border-l-2 border-red-500' : ''}`}>
                  <div className="flex items-start gap-2.5">
                    {/* Checkbox */}
                    <button onClick={(e) => toggleCheck(item._id, e)} className="mt-0.5 text-slate-500 hover:text-teal-400 transition flex-shrink-0">
                      {checked.has(item._id) ? <CheckSquare className="w-4 h-4 text-teal-400" /> : <Square className="w-4 h-4" />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{item.name}</p>
                          {!item.isRead && <span className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" />}
                        </div>
                        <p className="text-slate-600 text-[10px] flex-shrink-0">{new Date(item.createdAt).toLocaleDateString()}</p>
                      </div>
                      <p className="text-slate-400 text-xs truncate">{item.email}</p>
                      {item.inquiry && <p className="text-red-400 text-[10px] font-semibold mt-0.5 truncate">{item.inquiry}</p>}
                      <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{item.message}</p>
                      <div className="flex items-center gap-2 mt-1">
                        {item.isReplied && (
                          <span className="flex items-center gap-0.5 text-[10px] text-green-400 font-medium">
                            <CheckCircle className="w-2.5 h-2.5" /> Replied
                          </span>
                        )}
                        {item.replyHistory?.length > 0 && (
                          <span className="text-[10px] text-slate-500">{item.replyHistory.length} reply</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="admin-card space-y-5">
              {/* Contact Info */}
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-white font-semibold text-lg">{selected.name}</h2>
                    {selected.isReplied
                      ? <span className="badge badge-green flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Replied</span>
                      : <span className="badge badge-yellow flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>}
                    {!selected.isRead && <span className="badge badge-red">Unread</span>}
                  </div>
                  <p className="text-slate-400 text-sm flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                    <a href={`mailto:${selected.email}`} className="hover:text-red-400 truncate">{selected.email}</a>
                  </p>
                  {selected.phone && (
                    <p className="text-slate-400 text-sm flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      <a href={`tel:${selected.phone}`} className="hover:text-red-400">{selected.phone}</a>
                    </p>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {/* Reply button hidden
                  <button
                    onClick={() => setCompose({ mode: 'reply', contact: selected })}
                    className="btn-primary text-xs flex items-center gap-1.5 px-3 py-2">
                    <Send className="w-3.5 h-3.5" /> Reply
                  </button>
                  */}
                  <button onClick={() => handleDelete(selected._id)} className="btn-danger p-2">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Inquiry type */}
              {selected.inquiry && (
                <div>
                  <p className="admin-label">Inquiry / Service</p>
                  <span className="badge badge-blue">{selected.inquiry}</span>
                </div>
              )}

              {/* Message */}
              <div>
                <p className="admin-label">Message</p>
                <div className="bg-slate-900/60 rounded-xl p-4 text-slate-300 text-sm leading-relaxed border border-slate-700/40 whitespace-pre-wrap">
                  {selected.message}
                </div>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-4 text-xs text-slate-500 pt-2 border-t border-slate-700/40 flex-wrap">
                <p className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(selected.createdAt).toLocaleString()}</p>
                {selected.isRead && <span className="flex items-center gap-1 text-green-400"><MailOpen className="w-3 h-3" /> Read</span>}
                {selected.ipAddress && <span>IP: {selected.ipAddress}</span>}
              </div>

              {/* Reply History */}
              {selected.replyHistory?.length > 0 && (
                <div>
                  <p className="admin-label flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" /> Reply History ({selected.replyHistory.length})
                  </p>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {[...selected.replyHistory].reverse().map((r, i) => (
                      <div key={i} className="bg-slate-900/50 rounded-xl border border-slate-700/40 p-3">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-white text-xs font-semibold">{r.subject}</p>
                          <p className="text-slate-500 text-[10px]">{new Date(r.sentAt).toLocaleString()}</p>
                        </div>
                        <p className="text-slate-400 text-xs line-clamp-2">{r.body}</p>
                        {(r.cc || r.bcc) && (
                          <p className="text-slate-600 text-[10px] mt-1">
                            {r.cc && `CC: ${r.cc}`}{r.cc && r.bcc && ' · '}{r.bcc && `BCC: ${r.bcc}`}
                          </p>
                        )}
                        <p className="text-slate-600 text-[10px] mt-0.5">Sent by: {r.sentBy}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="admin-card flex items-center justify-center h-full min-h-48">
              <div className="text-center text-slate-500">
                <Eye className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Select an enquiry to view details</p>
                {checked.size > 0 && (
                  <button onClick={() => setCompose({ mode: 'bulk' })}
                    className="mt-4 btn-primary text-xs flex items-center gap-1.5 mx-auto">
                    <Mail className="w-3.5 h-3.5" /> Email {checked.size} Selected
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {compose && (
        <ComposeModal
          mode={compose.mode}
          contact={compose.contact}
          selectedContacts={checkedContacts}
          allContacts={items}
          onClose={() => setCompose(null)}
          onSent={() => { fetchContacts(); if (compose.contact) setSelected(null); }}
        />
      )}
    </div>
  );
}
