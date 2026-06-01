import React, { useRef, useEffect } from 'react';

/**
 * Auto-resizing chat input with keyboard shortcuts and model/PDF selectors.
 */
export default function ChatInput({
  value,
  onChange,
  onSend,
  loading = false,
  disabled = false,
  placeholder = 'Ask a question...',
}) {
  const textareaRef = useRef(null);

  // Auto-resize textarea as user types
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, [value]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!loading && value.trim()) onSend();
    }
  };

  return (
    <div className="flex items-end gap-3 bg-dark-700 border border-dark-600 focus-within:border-accent-500/70 rounded-2xl px-4 py-3 transition-all duration-200 shadow-lg">
      <textarea
        ref={textareaRef}
        value={value}
        onChange={onChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled || loading}
        rows={1}
        className="flex-1 bg-transparent text-gray-200 placeholder-gray-500 resize-none focus:outline-none text-sm leading-relaxed disabled:opacity-50"
        style={{ minHeight: '24px', maxHeight: '160px' }}
      />
      <button
        onClick={onSend}
        disabled={!value.trim() || loading || disabled}
        className="flex-shrink-0 w-9 h-9 rounded-xl bg-accent-600 hover:bg-accent-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-150 shadow-sm"
        title="Send message (Enter)"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        )}
      </button>
    </div>
  );
}
