const { body, query, param, validationResult } = require('express-validator');

/**
 * Runs after validation chains — short-circuits with 422 if any rule fails.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      error: 'Validation failed',
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

/** POST /api/events */
const ingestEventRules = [
  body('session_id').isString().trim().notEmpty().withMessage('session_id is required'),
  body('event_type')
    .isIn(['page_view', 'click'])
    .withMessage('event_type must be page_view or click'),
  body('page_url').isURL({ require_tld: false }).withMessage('page_url must be a valid URL'),
  body('timestamp').isISO8601().withMessage('timestamp must be an ISO 8601 date string'),
  body('x')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('x must be a non-negative number'),
  body('y')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('y must be a non-negative number'),
];

/** GET /api/events/sessions/:sessionId */
const sessionIdRules = [
  param('sessionId').isString().trim().notEmpty().withMessage('sessionId param is required'),
];

/** GET /api/events/heatmap */
const heatmapRules = [
  query('page_url').isURL({ require_tld: false }).withMessage('page_url must be a valid URL'),
];

module.exports = {
  validate,
  ingestEventRules,
  sessionIdRules,
  heatmapRules,
};
