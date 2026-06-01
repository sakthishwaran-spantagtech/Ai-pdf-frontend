import React, { useState } from 'react';
import { useKnowledge } from '../hooks/useKnowledge';
import { useToast } from '../components/common/Toast';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/Spinner';
import { KNOWLEDGE_CATEGORIES } from '../utils/constants';
import { truncate, groupBy } from '../utils/helpers';

const EMPTY_FORM = { title: '', content: '', source: '', category: 'General' };

export default function KnowledgePage() {
  const { knowledge, loading, create, update, remove } = useKnowledge();
  const toast = useToast();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(null); // { id, title }
  const [deleting, setDeleting] = useState(false);

  const resetForm = () => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(false); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error('Title and content are required');
      return;
    }
    setSubmitting(true);
    try {
      if (editingId) {
        await update(editingId, form);
        toast.success('Knowledge entry updated');
      } else {
        const chunks = await create(form);
        toast.success(`Saved — ${chunks.length} chunk${chunks.length !== 1 ? 's' : ''} created`);
      }
      resetForm();
    } catch (err) {
      toast.error('Save failed: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (entry) => {
    setForm({ title: entry.title, content: entry.content, source: entry.source || '', category: entry.category || 'General' });
    setEditingId(entry.id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await remove(confirmDelete.id);
      toast.success(`"${confirmDelete.title}" deleted`);
      setConfirmDelete(null);
    } catch (err) {
      toast.error('Delete failed: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = knowledge.filter(k =>
    !searchQuery ||
    k.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    k.content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const grouped = groupBy(filtered, 'title');

  const categoryBadgeColors = {
    Technical: 'badge-blue', General: 'badge-green', Business: 'badge-yellow',
    Science: 'badge-blue', Legal: 'badge-red', Medical: 'badge-red',
    Finance: 'badge-yellow', Education: 'badge-green',
  };

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Knowledge Base</h1>
            <p className="text-gray-500 mt-1 text-sm">Store and manage text knowledge for AI retrieval</p>
          </div>
          <button
            onClick={() => { resetForm(); setShowForm(v => !v); }}
            className="btn-primary"
          >
            {showForm ? (
              <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>Cancel</>
            ) : (
              <><svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Add Knowledge</>
            )}
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="card p-6 mb-8 animate-slide-up border-accent-500/20">
            <h2 className="text-base font-semibold text-white mb-5">
              {editingId ? '✏️ Edit Entry' : '➕ New Knowledge Entry'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-gray-400 text-xs font-medium mb-1.5">Title *</label>
                  <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="e.g., Company Refund Policy" className="input-field" required />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs font-medium mb-1.5">Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    className="input-field">
                    {KNOWLEDGE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 text-xs font-medium mb-1.5">Source</label>
                  <input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                    placeholder="e.g., handbook, website" className="input-field" />
                </div>
                <div className="col-span-2">
                  <label className="block text-gray-400 text-xs font-medium mb-1.5">Content *</label>
                  <textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                    placeholder="Enter the knowledge content. Texts over 500 characters are auto-chunked for better retrieval..."
                    rows={7} className="input-field resize-none font-mono text-xs leading-relaxed" required />
                  <div className="flex justify-between mt-1">
                    <p className="text-gray-600 text-xs">{form.content.length} characters</p>
                    {form.content.length > 500 && (
                      <p className="text-accent-500 text-xs">Will be split into ~{Math.ceil(form.content.length / 450)} chunks</p>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={submitting}
                  className="btn-primary">
                  {submitting ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving...</> : editingId ? 'Update Entry' : 'Save Knowledge'}
                </button>
                <button type="button" onClick={resetForm} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-5">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search knowledge entries..." className="input-field pl-10" />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* Stats row */}
        <div className="flex gap-4 mb-4 text-xs text-gray-600">
          <span>{knowledge.length} chunks stored</span>
          <span>·</span>
          <span>{Object.keys(groupBy(knowledge, 'title')).length} entries</span>
          {searchQuery && <><span>·</span><span className="text-accent-400">{filtered.length} matching</span></>}
        </div>

        {/* List */}
        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>
        ) : Object.keys(grouped).length === 0 ? (
          <EmptyState
            icon={<svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13" /></svg>}
            title={searchQuery ? 'No matching entries' : 'No knowledge yet'}
            description={searchQuery ? 'Try a different search term.' : 'Add your first knowledge entry to get started.'}
            action={!searchQuery ? () => setShowForm(true) : null}
            actionLabel="Add Knowledge"
          />
        ) : (
          <div className="space-y-2.5">
            {Object.entries(grouped).map(([title, chunks]) => {
              const first = chunks[0];
              const colorClass = categoryBadgeColors[first.category] || 'badge-blue';
              return (
                <div key={title} className="card p-4 hover:border-dark-500 transition-all group">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-accent-600/12 border border-accent-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-accent-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="text-sm font-medium text-white">{title}</h3>
                        {first.category && <span className={`badge ${colorClass}`}>{first.category}</span>}
                        {chunks.length > 1 && <span className="badge badge-green">{chunks.length} chunks</span>}
                      </div>
                      <p className="text-gray-500 text-xs leading-relaxed">
                        {truncate(first.content, 160)}
                      </p>
                      {first.source && (
                        <p className="text-gray-700 text-xs mt-1">Source: {first.source}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => handleEdit(first)}
                        className="text-gray-500 hover:text-white text-xs px-2.5 py-1.5 rounded-lg hover:bg-dark-600 transition-colors flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                        Edit
                      </button>
                      <button onClick={() => setConfirmDelete({ id: first.id, title })}
                        className="text-gray-600 hover:text-red-400 text-xs px-2.5 py-1.5 rounded-lg hover:bg-red-500/10 transition-colors flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Knowledge Entry"
        message={`Are you sure you want to delete "${confirmDelete?.title}"? This cannot be undone.`}
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
