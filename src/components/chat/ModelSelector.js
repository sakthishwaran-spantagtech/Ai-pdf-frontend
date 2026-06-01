import React from 'react';

const MODELS = [
  { value: 'llama3.2:latest', label: 'Llama 3.2', badge: 'Recommended' },
  { value: 'tinyllama:latest', label: 'TinyLlama', badge: 'Fast' },
  { value: 'llama2:latest', label: 'Llama 2', badge: '' },
  { value: 'mistral:latest', label: 'Mistral 7B', badge: '' },
  { value: 'phi3:latest', label: 'Phi-3 Mini', badge: 'Compact' },
  { value: 'gemma:latest', label: 'Gemma', badge: '' },
];

/**
 * Dropdown for selecting the Ollama model.
 */
export default function ModelSelector({ value, onChange, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-dark-700 border border-dark-600 hover:border-dark-500 text-gray-300 text-xs rounded-lg pl-3 pr-8 py-1.5 focus:outline-none focus:border-accent-500 cursor-pointer transition-colors"
      >
        {MODELS.map((m) => (
          <option key={m.value} value={m.value}>
            {m.label}{m.badge ? ` (${m.badge})` : ''}
          </option>
        ))}
      </select>
      <svg
        className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none"
        fill="none" viewBox="0 0 24 24" stroke="currentColor"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );
}

export { MODELS };
