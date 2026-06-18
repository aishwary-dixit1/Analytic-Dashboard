const express = require('express');
const Event = require('../models/Event');
const { asyncHandler } = require('../middleware/errorHandler');
const {
  validate,
  ingestEventRules,
  sessionIdRules,
  heatmapRules,
} = require('../middleware/validators');

const router = express.Router();

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/events
// Receive and persist a single tracked event from the browser tracker.
// ─────────────────────────────────────────────────────────────────────────────
router.post(
  '/',
  ingestEventRules,
  validate,
  asyncHandler(async (req, res) => {
    const { session_id, event_type, page_url, timestamp, x, y } = req.body;

    await Event.create({
      session_id,
      event_type,
      page_url,
      timestamp: new Date(timestamp),
      x: x ?? null,
      y: y ?? null,
    });

    // 204 No Content is semantically correct — tracker fires-and-forgets
    res.status(204).end();
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/events/sessions
// Aggregate all sessions with their event counts, first seen, and last seen.
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/sessions',
  asyncHandler(async (_req, res) => {
    const sessions = await Event.aggregate([
      {
        $group: {
          _id: '$session_id',
          total_events: { $sum: 1 },
          first_seen: { $min: '$timestamp' },
          last_seen: { $max: '$timestamp' },
          pages_visited: { $addToSet: '$page_url' },
          event_types: { $push: '$event_type' },
        },
      },
      { $sort: { last_seen: -1 } },
      {
        $project: {
          _id: 0,
          session_id: '$_id',
          total_events: 1,
          first_seen: 1,
          last_seen: 1,
          pages_visited: { $size: '$pages_visited' },
          click_count: {
            $size: {
              $filter: {
                input: '$event_types',
                cond: { $eq: ['$$this', 'click'] },
              },
            },
          },
        },
      },
    ]);

    res.json({ data: sessions, count: sessions.length });
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/events/sessions/:sessionId
// All events for a specific session, ordered chronologically (user journey).
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/sessions/:sessionId',
  sessionIdRules,
  validate,
  asyncHandler(async (req, res) => {
    const events = await Event.find({ session_id: req.params.sessionId })
      .sort({ timestamp: 1 })
      .select('-__v')
      .lean();

    if (!events.length) {
      return res.status(404).json({ error: 'Session not found' });
    }

    res.json({ data: events, count: events.length });
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/events/heatmap?page_url=<url>
// Click coordinates for a specific page URL (used to render the heatmap).
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/heatmap',
  heatmapRules,
  validate,
  asyncHandler(async (req, res) => {
    const { page_url } = req.query;

    const clicks = await Event.find({
      event_type: 'click',
      page_url,
      x: { $ne: null },
      y: { $ne: null },
    })
      .select('x y timestamp -_id')
      .sort({ timestamp: 1 })
      .lean();

    res.json({ data: clicks, count: clicks.length });
  })
);

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/events/pages
// Distinct page URLs that have at least one click — drives the heatmap selector.
// ─────────────────────────────────────────────────────────────────────────────
router.get(
  '/pages',
  asyncHandler(async (_req, res) => {
    const pages = await Event.distinct('page_url');
    res.json({ data: pages });
  })
);

module.exports = router;
