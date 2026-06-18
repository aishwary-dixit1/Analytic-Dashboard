const mongoose = require('mongoose');

/**
 * Event — represents a single tracked user interaction.
 *
 * Stored flat (no sub-documents) for efficient aggregation queries.
 * Indexes are placed on the fields used in all three read paths:
 *   - session list  →  group by session_id
 *   - session detail →  filter session_id + sort timestamp
 *   - heatmap       →  filter event_type + page_url
 */
const eventSchema = new mongoose.Schema(
  {
    session_id: {
      type: String,
      required: [true, 'session_id is required'],
      trim: true,
      maxlength: [128, 'session_id too long'],
      index: true,
    },
    event_type: {
      type: String,
      required: [true, 'event_type is required'],
      enum: {
        values: ['page_view', 'click'],
        message: 'event_type must be page_view or click',
      },
    },
    page_url: {
      type: String,
      required: [true, 'page_url is required'],
      trim: true,
      maxlength: [2048, 'page_url too long'],
    },
    timestamp: {
      type: Date,
      required: [true, 'timestamp is required'],
      index: true,
    },
    // Coordinates — only populated for click events
    x: { type: Number, default: null },
    y: { type: Number, default: null },
  },
  {
    // Disable Mongoose's auto-managed timestamps
    timestamps: false,
    // Lean-friendly: strip __v from all results
    versionKey: false,
  }
);

// Compound index for heatmap queries: filter by type + URL
eventSchema.index({ event_type: 1, page_url: 1 });

// Compound index for session detail: filter by session, sort by time
eventSchema.index({ session_id: 1, timestamp: 1 });

module.exports = mongoose.model('Event', eventSchema);
