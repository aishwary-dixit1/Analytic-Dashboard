/**
 * Format an ISO date string to a human-readable local datetime.
 * @param {string | Date} date
 * @returns {string}
 */
export function formatDateTime(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(date));
}

/**
 * Format a date to show only the time portion.
 * @param {string | Date} date
 * @returns {string}
 */
export function formatTime(date) {
  return new Intl.DateTimeFormat('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date(date));
}

/**
 * Compute duration between two ISO strings.
 * @param {string} from
 * @param {string} to
 * @returns {string}  e.g. "2m 34s"
 */
export function duration(from, to) {
  const ms = new Date(to) - new Date(from);
  if (ms < 1000) return '< 1s';
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  if (m === 0) return `${s}s`;
  return `${m}m ${s % 60}s`;
}

/**
 * Truncate a URL for display, keeping the hostname and path.
 * @param {string} url
 * @param {number} maxLen
 * @returns {string}
 */
export function truncateUrl(url, maxLen = 60) {
  try {
    const u = new URL(url);
    const display = u.hostname + u.pathname + u.search;
    if (display.length <= maxLen) return display;
    return display.slice(0, maxLen - 1) + '…';
  } catch {
    return url.slice(0, maxLen);
  }
}
