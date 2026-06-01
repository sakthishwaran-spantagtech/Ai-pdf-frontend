import { useState, useEffect, useCallback } from 'react';
import { pdfAPI } from '../services/api';

/**
 * Custom hook for PDF document management.
 */
export function usePdf() {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await pdfAPI.getAll();
      setPdfs(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const upload = useCallback(async (file) => {
    setUploading(true);
    setUploadProgress(0);
    setError(null);
    try {
      const res = await pdfAPI.upload(file, (evt) => {
        setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
      });
      await loadAll();
      return res.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  }, [loadAll]);

  const remove = useCallback(async (id) => {
    await pdfAPI.delete(id);
    setPdfs(prev => prev.filter(p => p.id !== id));
  }, []);

  const completedPdfs = pdfs.filter(p => p.status === 'COMPLETED');

  return {
    pdfs,
    completedPdfs,
    loading,
    uploading,
    uploadProgress,
    error,
    reload: loadAll,
    upload,
    remove,
  };
}
