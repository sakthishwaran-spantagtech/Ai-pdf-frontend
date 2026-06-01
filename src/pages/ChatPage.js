import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useChat } from '../hooks/useChat';
import { usePdf } from '../hooks/usePdf';
import { useLocalStorage } from '../hooks/useLocalStorage';
import ChatBubble from '../components/chat/ChatBubble';
import ChatInput from '../components/chat/ChatInput';
import TypingIndicator from '../components/chat/TypingIndicator';
import ModelSelector from '../components/chat/ModelSelector';
import { STARTER_QUESTIONS, DEFAULT_MODEL } from '../utils/constants';

export default function ChatPage() {
  const location = useLocation();
  const [input, setInput] = useState('');
  const [selectedModel, setSelectedModel] = useLocalStorage('nb_model', DEFAULT_MODEL);
  const [selectedPdfId, setSelectedPdfId] = useState(
    location.state?.pdfId ? String(location.state.pdfId) : ''
  );
  const messagesEndRef = useRef(null);
  const { completedPdfs } = usePdf();

  const selectedPdf = completedPdfs.find(p => String(p.id) === selectedPdfId) || null;

  const { messages, loading, sendMessage, clearMessages, sessionId } = useChat({
    pdfDocumentId: selectedPdf?.id || null,
    model: selectedModel,
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');
    await sendMessage(q);
  };

  const handleStarterClick = (q) => {
    setInput(q);
    setTimeout(handleSend, 50);
  };

  return (
    <div className="flex flex-col h-full bg-dark-950">
      {/* ── Top Bar ── */}
      <div className="flex items-center gap-3 px-6 py-3.5 border-b border-dark-700 bg-dark-900/80 backdrop-blur-sm">
        {/* Status dot */}
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <div>
            <p className="text-white text-sm font-medium leading-tight">
              {selectedPdf ? selectedPdf.fileName : 'Knowledge Base'}
            </p>
            <p className="text-gray-600 text-xs leading-tight">
              {selectedPdf ? 'PDF document context' : `Session: ${sessionId.slice(0, 8)}`}
            </p>
          </div>
        </div>

        <div className="flex-1" />

        {/* PDF scope selector */}
        <div className="relative">
          <select
            value={selectedPdfId}
            onChange={e => setSelectedPdfId(e.target.value)}
            className="appearance-none bg-dark-700 border border-dark-600 text-gray-300 text-xs rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:border-accent-500 cursor-pointer max-w-[180px] truncate"
          >
            <option value="">📚 Knowledge Base</option>
            {completedPdfs.map(p => (
              <option key={p.id} value={String(p.id)}>📄 {p.fileName}</option>
            ))}
          </select>
          <svg className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-500 pointer-events-none"
            fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {/* Model selector */}
        <ModelSelector value={selectedModel} onChange={setSelectedModel} />

        {/* Clear button */}
        {messages.length > 0 && (
          <button
            onClick={clearMessages}
            className="flex items-center gap-1.5 text-gray-500 hover:text-gray-300 text-xs px-2 py-1.5 rounded-lg hover:bg-dark-700 transition-colors"
            title="Clear conversation"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear
          </button>
        )}
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5 chat-messages">
        {messages.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-accent-600/10 border border-accent-500/20 flex items-center justify-center mb-5">
              <svg className="w-8 h-8 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-white mb-2">
              {selectedPdf ? `Chat with ${selectedPdf.fileName}` : 'Ask your knowledge base'}
            </h2>
            <p className="text-gray-500 text-sm max-w-sm mb-8 leading-relaxed">
              {selectedPdf
                ? 'Ask any question about this PDF. The AI answers using only its extracted content.'
                : 'Ask questions about your stored knowledge. Answers come only from what you\'ve saved.'}
            </p>
            {/* Starter questions grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-lg">
              {STARTER_QUESTIONS.slice(0, 4).map(q => (
                <button
                  key={q}
                  onClick={() => handleStarterClick(q)}
                  className="card p-3 text-left text-sm text-gray-400 hover:text-gray-200 hover:border-accent-500/30 transition-all"
                >
                  <svg className="w-3.5 h-3.5 text-accent-500 mb-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  {q}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <ChatBubble key={msg.id} message={msg} />
            ))}
            {loading && <TypingIndicator model={selectedModel} />}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ── Input ── */}
      <div className="border-t border-dark-700 bg-dark-900/80 backdrop-blur-sm p-4">
        <ChatInput
          value={input}
          onChange={e => setInput(e.target.value)}
          onSend={handleSend}
          loading={loading}
          placeholder={
            selectedPdf
              ? `Ask a question about "${selectedPdf.fileName}"…`
              : 'Ask a question about your knowledge base…'
          }
        />
        <p className="text-gray-700 text-xs text-center mt-2">
          Enter to send · Shift+Enter for new line · Answers based only on retrieved knowledge
        </p>
      </div>
    </div>
  );
}
