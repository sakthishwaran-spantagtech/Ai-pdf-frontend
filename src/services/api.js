import axios from 'axios';

// Base URL points to Spring Boot backend (proxied via package.json proxy in dev)
const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000, // 2 min timeout for Ollama responses
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Network error';
    console.error('[API Error]', message);
    return Promise.reject(new Error(message));
  }
);

// ─── Chat APIs ───────────────────────────────────────────────────────────────

export const chatAPI = {
  askQuestion: (request) => api.post('/chat/ask', request),
  getChatHistory: (sessionId) => api.get(`/chat/history/${sessionId}`),
  getAllHistory: (page = 0, size = 20) => api.get(`/chat/history?page=${page}&size=${size}`),
  getPdfChatHistory: (pdfId) => api.get(`/chat/history/pdf/${pdfId}`),
  clearSession: (sessionId) => api.delete(`/chat/history/${sessionId}`),
  healthCheck: () => api.get('/chat/health'),
};

// ─── Knowledge APIs ──────────────────────────────────────────────────────────

export const knowledgeAPI = {
  create: (data) => api.post('/knowledge', data),
  getAll: () => api.get('/knowledge'),
  getById: (id) => api.get(`/knowledge/${id}`),
  update: (id, data) => api.put(`/knowledge/${id}`, data),
  delete: (id) => api.delete(`/knowledge/${id}`),
  search: (query) => api.get(`/knowledge/search?query=${encodeURIComponent(query)}`),
};

// ─── PDF APIs ────────────────────────────────────────────────────────────────

export const pdfAPI = {
  upload: (file, onUploadProgress) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/pdf/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    });
  },
  getAll: () => api.get('/pdf'),
  getById: (id) => api.get(`/pdf/${id}`),
  delete: (id) => api.delete(`/pdf/${id}`),
};

export default api;
