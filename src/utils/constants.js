/**
 * Application-wide constants for NeuralBase frontend.
 */

export const APP_NAME = 'NeuralBase';
export const APP_TAGLINE = 'AI Knowledge Assistant';

export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

/** Available Ollama models */
export const OLLAMA_MODELS = [
  { value: 'llama3.2:latest', label: 'Llama 3.2', description: 'Best quality, recommended' },
  { value: 'tinyllama:latest', label: 'TinyLlama', description: 'Fastest, lower quality' },
  { value: 'llama2:latest', label: 'Llama 2', description: 'Stable general purpose' },
  { value: 'mistral:latest', label: 'Mistral 7B', description: 'Strong reasoning' },
  { value: 'phi3:latest', label: 'Phi-3 Mini', description: 'Compact & efficient' },
  { value: 'gemma:latest', label: 'Gemma', description: "Google's open model" },
];

export const DEFAULT_MODEL = 'llama3.2:latest';

/** Knowledge category options */
export const KNOWLEDGE_CATEGORIES = [
  'General',
  'Technical',
  'Business',
  'Science',
  'History',
  'Legal',
  'Medical',
  'Finance',
  'Education',
  'Other',
];

/** PDF processing statuses */
export const PDF_STATUS = {
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
};

/** Chat source types */
export const SOURCE_TYPE = {
  KNOWLEDGE: 'KNOWLEDGE',
  PDF: 'PDF',
};

/** Max file size for PDF uploads (50 MB) */
export const MAX_PDF_SIZE_BYTES = 50 * 1024 * 1024;

/** Suggested starter questions for empty chat */
export const STARTER_QUESTIONS = [
  'What topics are in my knowledge base?',
  'Summarize what you know about this document',
  'What are the key points covered?',
  'Explain the main concepts in detail',
  'What are the most important facts here?',
  'Can you provide an overview of this content?',
];

/** Chat session storage key */
export const SESSION_STORAGE_KEY = 'nb_chat_session';
