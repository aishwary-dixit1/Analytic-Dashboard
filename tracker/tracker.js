/**
 * CausalFunnel Tracker v1.0.0
 *
 * Drop-in analytics script. Add to any page:
 *   <script src="/tracker.js" data-api="http://localhost:5000/api/events"></script>
 *
 * Tracked events:
 *   - page_view  (fires once on script load)
 *   - click      (fires on every document click)
 *
 * Session ID is persisted in localStorage so it survives page navigations
 * within the same browser tab/profile.
 */
(function (window, document) {
  'use strict';

  // ── Config ────────────────────────────────────────────────────────────────
  var currentScript = document.currentScript || (function () {
    var scripts = document.getElementsByTagName('script');
    return scripts[scripts.length - 1];
  })();

  var API_URL =
    (currentScript && currentScript.getAttribute('data-api')) ||
    'http://localhost:5000/api/events';

  var SESSION_KEY = 'cf_session_id';

  // ── Session ID ─────────────────────────────────────────────────────────────
  function generateId() {
    var rand = Math.random().toString(36).slice(2, 10);
    var time = Date.now().toString(36);
    return 'sess_' + rand + time;
  }

  function getSessionId() {
    try {
      var existing = localStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      var id = generateId();
      localStorage.setItem(SESSION_KEY, id);
      return id;
    } catch (_) {
      // localStorage blocked (e.g. private browsing in some browsers)
      return generateId();
    }
  }

  var SESSION_ID = getSessionId();

  // ── Event dispatch ─────────────────────────────────────────────────────────
  function dispatch(payload) {
    // Use sendBeacon when available — non-blocking, survives page unload
    if (navigator.sendBeacon) {
      // Using text/plain bypasses the CORS preflight requirement during page unload
      var blob = new Blob([JSON.stringify(payload)], { type: 'text/plain' });
      var sent = navigator.sendBeacon(API_URL, blob);
      
      // If successfully queued by the browser, exit to avoid double-fire the fetch
      if (sent) return; 
    }



    // Fallback: async fetch (ignored silently on failure)
    fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(function () {
      // Silently swallow — analytics must never break the host page
    });
  }

  function buildBase(type) {
    // Clean the URL by splitting at the hash character and taking only the prefix
    var cleanUrl = window.location.href.split('#')[0];

    return {
      session_id: SESSION_ID,
      event_type: type,
      page_url: cleanUrl,
      timestamp: new Date().toISOString(),
    };
  }

  // ── page_view ─────────────────────────────────────────────────────────────
  dispatch(Object.assign(buildBase('page_view'), { x: null, y: null }));

  // ── click ─────────────────────────────────────────────────────────────────
  document.addEventListener(
    'click',
    function (e) {
      dispatch(
        Object.assign(buildBase('click'), {
          x: e.clientX,
          y: e.clientY,
        })
      );
    },
    { passive: true }
  );
})(window, document);
