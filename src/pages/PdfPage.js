import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePdf } from '../hooks/usePdf';
import { useToast } from '../components/common/Toast';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/Spinner';
import { formatBytes, formatDateTime, validatePdfFile } from '../utils/helpers';

function StatusBadge({ status }) {
  const styles = {
    COMPLETED: 'badge-green',
    PROCESSING: 'badge-yellow',
    FAILED: 'badge-red',
  };
  const labels = { COMPLETED: '✓ Ready', PROCESSING: '⟳ Processing', FAILED: '✕ Failed' };
  return <span className={`badge ${styles[status] || 'badge-blue'}`}>{labels[status] || status}</span>;
}

export default function PdfPage() {
  const { pdfs, loading, uploading, uploadProgress, upload, remove } = usePdf();
  const toast = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleUpload = async (file) => {
    const err = validatePdfFile(file);
    if (err) { toast.error(err); return; }

    try {
      const result = await upload(file);
      toast.success(`"${result.fileName}" processed — ${result.chunkCount} chunks from ${result.pageCount} pages`);
    } catch (err) {
      toast.error('Upload failed: ' + err.message);
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  };

  const handleDeleteConfirm = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await remove(confirmDelete.id);
      toast.success(`"${confirmDelete.fileName}" deleted`);
      setConfirmDelete(null);
    } catch (err) {
      toast.error('Delete failed: ' + err.message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">PDF Documents</h1>
          <p className="text-gray-500 text-sm mt-1">Upload PDFs — text is extracted by PDFBox and made searchable for AI chat</p>
        </div>

        {/* Upload Drop Zone */}
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          onClick={() => !uploading && fileInputRef.current?.click()}
          className={`mb-8 border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
            dragOver ? 'border-accent-500 bg-accent-500/5 scale-[1.01]'
            : uploading ? 'border-dark-600 bg-dark-800 cursor-not-allowed'
            : 'border-dark-600 bg-dark-800/60 hover:border-blue-500/40 hover:bg-dark-700/40'
          }`}
        >
          <input ref={fileInputRef} type="file" accept=".pdf" className="hidden"
            onChange={e => handleUpload(e.target.files[0])} disabled={uploading} />

          {uploading ? (
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500/15 flex items-center justify-center mx-auto">
                <span className="w-6 h-6 border-2 border-blue-500/40 border-t-blue-400 rounded-full animate-spin" />
              </div>
              <div>
                <p className="text-white font-medium">Extracting text from PDF…</p>
                <p className="text-gray-500 text-sm mt-1">PDFBox is processing your document</p>
              </div>
              <div className="max-w-xs mx-auto">
                <div className="flex justify-between text-xs text-gray-600 mb-1.5">
                  <span>Uploading</span><span>{uploadProgress}%</span>
                </div>
                <div className="h-1.5 bg-dark-600 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-500 to-accent-500 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }} />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="w-12 h-12 rounded-xl bg-blue-500/12 border border-blue-500/25 flex items-center justify-center mx-auto">
                <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div>
                <p className="text-white font-medium">Drop a PDF here, or click to browse</p>
                <p className="text-gray-500 text-sm mt-1">Text-based PDFs only · Max 50 MB</p>
              </div>
              <div className="flex items-center justify-center gap-5 text-xs text-gray-700 pt-1">
                <span className="flex items-center gap-1"><span className="text-green-500">✓</span> PDFBox extraction</span>
                <span className="flex items-center gap-1"><span className="text-green-500">✓</span> Auto-chunking</span>
                <span className="flex items-center gap-1"><span className="text-green-500">✓</span> RAG-ready</span>
              </div>
            </div>
          )}
        </div>

        {/* List */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Documents ({pdfs.length})
          </h2>
        </div>

        {loading ? (
          <div className="space-y-3">{[1,2].map(i => <SkeletonCard key={i} />)}</div>
        ) : pdfs.length === 0 ? (
          <EmptyState
            icon={<svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
            title="No PDFs uploaded yet"
            description="Upload a PDF above to extract its content and start chatting with it."
          />
        ) : (
          <div className="space-y-2.5">
            {pdfs.map(pdf => (
              <div key={pdf.id} className="card p-4 hover:border-dark-500 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-500/12 border border-red-500/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-medium text-white truncate">{pdf.fileName}</p>
                      <StatusBadge status={pdf.status} />
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-xs text-gray-600">
                      <span>{formatBytes(pdf.fileSize)}</span>
                      {pdf.pageCount && <span>{pdf.pageCount} pages</span>}
                      {pdf.chunkCount && <span>{pdf.chunkCount} chunks</span>}
                      <span>{formatDateTime(pdf.uploadedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    {pdf.status === 'COMPLETED' && (
                      <button
                        onClick={() => navigate('/chat', { state: { pdfId: pdf.id } })}
                        className="flex items-center gap-1.5 text-xs text-accent-400 hover:text-accent-300 px-3 py-1.5 rounded-lg hover:bg-accent-500/10 transition-colors border border-accent-500/30"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                        </svg>
                        Chat
                      </button>
                    )}
                    <button
                      onClick={() => setConfirmDelete({ id: pdf.id, fileName: pdf.fileName })}
                      className="text-gray-600 hover:text-red-400 p-1.5 rounded-lg hover:bg-red-500/10 transition-colors"
                      title="Delete PDF"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete PDF Document"
        message={`Delete "${confirmDelete?.fileName}" and all its extracted knowledge chunks? This cannot be undone.`}
        confirmLabel="Delete PDF"
        loading={deleting}
      />
    </div>
  );
}
