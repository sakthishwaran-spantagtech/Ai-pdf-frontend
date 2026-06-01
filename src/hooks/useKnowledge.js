import { useState, useEffect, useCallback } from 'react';
import { knowledgeAPI } from '../services/api';

/**
 * Custom hook for knowledge base CRUD operations.
 */
export function useKnowledge() {
  const [knowledge, setKnowledge] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await knowledgeAPI.getAll();
      setKnowledge(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const create = useCallback(async (data) => {
    const res = await knowledgeAPI.create(data);
    await loadAll();
    return res.data;
  }, [loadAll]);

  const update = useCallback(async (id, data) => {
    const res = await knowledgeAPI.update(id, data);
    await loadAll();
    return res.data;
  }, [loadAll]);

  const remove = useCallback(async (id) => {
    await knowledgeAPI.delete(id);
    setKnowledge(prev => prev.filter(k => k.id !== id));
  }, []);

  return { knowledge, loading, error, reload: loadAll, create, update, remove };
}
