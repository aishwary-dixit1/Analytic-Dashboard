const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

const BASE = isLocalhost 
  ? '/api/events' 
  : 'https://causalfunnel-api.onrender.com/api/events';

/**
 * Typed API client.
 * All functions throw on non-2xx responses so callers handle errors uniformly.
 */

async function request(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `HTTP ${res.status}`);
  }
  return res.json();
}

/**
 * GET /api/events/sessions
 * @returns {{ data: Session[], count: number }}
 *
 * Session shape:
 *   { session_id, total_events, first_seen, last_seen, pages_visited, click_count }
 */
export async function fetchSessions() {
  return request(`${BASE}/sessions`);
}

/**
 * GET /api/events/sessions/:sessionId
 * @returns {{ data: Event[], count: number }}
 *
 * Event shape:
 *   { session_id, event_type, page_url, timestamp, x, y }
 */
export async function fetchSessionEvents(sessionId) {
  return request(`${BASE}/sessions/${encodeURIComponent(sessionId)}`);
}

/**
 * GET /api/events/pages
 * @returns {{ data: string[] }}
 */
export async function fetchPages() {
  return request(`${BASE}/pages`);
}

/**
 * GET /api/events/heatmap?page_url=<url>
 * @returns {{ data: ClickPoint[], count: number }}
 *
 * ClickPoint shape: { x, y, timestamp }
 */
export async function fetchHeatmap(pageUrl) {
  return request(`${BASE}/heatmap?page_url=${encodeURIComponent(pageUrl)}`);
}
