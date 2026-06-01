/**
 * Shared utility functions for the NeuralBase frontend.
 */

/**
 * Formats a byte count into a human-readable string.
 * @param {number} bytes
 * @returns {string}  e.g. "1.4 MB"
 */
export function formatBytes(bytes) {
  if (bytes == null || bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0)} ${units[i]}`;
}

/**
 * Formats an ISO date string into a friendly local string.
 */
export function formatDate(dateStr, opts = {}) {
  if (!dateStr) return '—';
  const defaults = { month: 'short', day: 'numeric', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('en-US', { ...defaults, ...opts });
}

/**
 * Formats a date/time string with time component.
 */
export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('en-US', {
    month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Returns "just now", "5 min ago", "2 hours ago", etc.
 */
export function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

/**
 * Truncates a string to a given character limit with an ellipsis.
 */
export function truncate(str, limit = 80) {
  if (!str) return '';
  return str.length <= limit ? str : str.slice(0, limit) + '…';
}

/**
 * Returns a deterministic pastel color for a given string (for avatars, tags, etc.).
 */
export function stringToColor(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 60%, 55%)`;
}

/**
 * Generates a random UUID-like session ID.
 */
export function generateSessionId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Debounces a function call.
 */
export function debounce(fn, delay = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

/**
 * Groups an array of objects by a key.
 */
export function groupBy(arr, key) {
  return arr.reduce((acc, item) => {
    const group = item[key] ?? 'Other';
    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {});
}

/**
 * Validates a PDF file before upload.
 * Returns an error string or null if valid.
 */
export function validatePdfFile(file) {
  if (!file) return 'No file selected';
  if (!file.name.toLowerCase().endsWith('.pdf')) return 'Only PDF files are supported';
  if (file.size > 50 * 1024 * 1024) return 'File must be smaller than 50 MB';
  if (file.size === 0) return 'File is empty';
  return null;
}

/**
 * Copies text to clipboard, returns a promise.
 */
export async function copyToClipboard(text) {
  if (navigator.clipboard) {
    return navigator.clipboard.writeText(text);
  }
  // Fallback for older browsers
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}
