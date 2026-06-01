import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';

/**
 * Chat bubble for a single message — user or AI.
 * AI messages render Markdown; user messages render plain text.
 */
export default function ChatBubble({ message }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : '';

  return (
    <div className={`flex items-start gap-3 animate-fade-in group ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold ${
        isUser
          ? 'bg-accent-600 text-white'
          : 'bg-dark-600 border border-dark-500'
      }`}>
        {isUser ? (
          (message.userName || 'U').charAt(0).toUpperCase()
        ) : (
          <svg className="w-4 h-4 text-accent-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        )}
      </div>

      {/* Content */}
      <div className={`relative max-w-[82%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={isUser ? 'chat-bubble-user' : 'chat-bubble-ai'}>
          {isUser ? (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
          ) : message.isError ? (
            <div className="text-red-300 text-sm">
              <p className="font-medium mb-1">⚠ Error</p>
              <p className="text-xs opacity-80 font-mono">{message.content}</p>
            </div>
          ) : (
            <div className="text-sm leading-relaxed prose prose-invert prose-sm max-w-none
              prose-p:my-1 prose-li:my-0.5 prose-headings:text-gray-200 prose-code:text-accent-300
              prose-code:bg-dark-900 prose-code:px-1 prose-code:py-0.5 prose-code:rounded
              prose-pre:bg-dark-900 prose-pre:border prose-pre:border-dark-700">
              <ReactMarkdown>{message.content}</ReactMarkdown>
            </div>
          )}
        </div>

        {/* Footer row */}
        <div className={`flex items-center gap-2 px-1 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          {formattedTime && (
            <span className="text-[11px] text-gray-600">{formattedTime}</span>
          )}
          {message.model && !isUser && (
            <span className="text-[11px] text-gray-600 font-mono">{message.model}</span>
          )}
          {message.responseTimeMs && !isUser && (
            <span className="text-[11px] text-gray-600">
              {(message.responseTimeMs / 1000).toFixed(1)}s
            </span>
          )}
          {/* Copy button — only for AI messages */}
          {!isUser && !message.isError && (
            <button
              onClick={copy}
              className="opacity-0 group-hover:opacity-60 hover:!opacity-100 transition-opacity"
              title="Copy to clipboard"
            >
              {copied ? (
                <svg className="w-3 h-3 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3 h-3 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
