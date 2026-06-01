import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { chatAPI } from '../services/api';
import { useAuth } from '../App';

/**
 * Custom hook that encapsulates all chat state and logic.
 * Returns messages, send function, loading state, and session controls.
 */
export function useChat({ pdfDocumentId = null, model = 'llama3.2:latest' } = {}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [sessionId] = useState(() => uuidv4());
  const { user } = useAuth();
  const abortRef = useRef(null);

  /**
   * Sends a question through the RAG pipeline.
   */
  const sendMessage = useCallback(async (question) => {
    if (!question?.trim() || loading) return;

    // Optimistically add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: question.trim(),
      userName: user?.name || 'You',
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    setError(null);

    try {
      const res = await chatAPI.askQuestion({
        question: question.trim(),
        sessionId,
        pdfDocumentId: pdfDocumentId || null,
        model,
      });

      const data = res.data;

      const aiMsg = {
        id: `ai-${data.id || Date.now()}`,
        role: 'assistant',
        content: data.success
          ? data.answer
          : `Unable to answer: ${data.errorMessage}`,
        isError: !data.success,
        model: data.model,
        responseTimeMs: data.responseTimeMs,
        sourceType: data.sourceType,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);
      return aiMsg;
    } catch (err) {
      const errorMsg = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: buildErrorMessage(err.message),
        isError: true,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [loading, sessionId, pdfDocumentId, model, user]);

  /**
   * Loads previous chat history for this session from the backend.
   */
  const loadHistory = useCallback(async () => {
    try {
      const res = await chatAPI.getChatHistory(sessionId);
      const restored = res.data.flatMap(item => [
        {
          id: `user-${item.id}`,
          role: 'user',
          content: item.question,
          userName: user?.name || 'You',
          timestamp: item.timestamp,
        },
        {
          id: `ai-${item.id}`,
          role: 'assistant',
          content: item.answer || '(no answer)',
          model: item.model,
          responseTimeMs: item.responseTimeMs,
          timestamp: item.timestamp,
        },
      ]);
      setMessages(restored);
    } catch (err) {
      console.error('Failed to load history:', err);
    }
  }, [sessionId, user]);

  const clearMessages = useCallback(() => {
    setMessages([]);
    chatAPI.clearSession(sessionId).catch(console.error);
  }, [sessionId]);

  return {
    messages,
    loading,
    error,
    sessionId,
    sendMessage,
    clearMessages,
    loadHistory,
    setMessages,
  };
}

function buildErrorMessage(msg) {
  if (msg?.includes('Ollama')) return msg;
  if (msg?.includes('Connection refused') || msg?.includes('ECONNREFUSED')) {
    return '**Cannot reach backend.** Make sure the Spring Boot server is running on port 8080.\n\n```\ncd backend && mvn spring-boot:run\n```';
  }
  return `**Request failed:** ${msg}\n\nCheck that Ollama is running and the model is downloaded.`;
}
