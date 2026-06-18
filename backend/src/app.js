const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const eventsRouter = require('./routes/events');
const { errorHandler, notFound } = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const createApp = () => {
  const app = express();

  // ── Security headers ──────────────────────────────────────────────────────
  app.use(helmet());

  // ── CORS ──────────────────────────────────────────────────────────────────
  const allowedOrigins = (
    process.env.CORS_ORIGINS ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5500,http://127.0.0.1:5500'
  )
    .split(',')
    .map((o) => o.trim());

  app.use(
    cors({
      credentials: true,
      origin: (origin, callback) => {
        // Allow non-browser requests (Postman, curl) and allowed origins
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(new Error(`CORS: origin ${origin} not allowed`));
        }
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type'],
      maxAge: 86400, // preflight cache 24h
    })
  );

  // ── Compression ───────────────────────────────────────────────────────────
  app.use(compression());

  // ── Body parsing ──────────────────────────────────────────────────────────
  app.use(express.json({ 
    limit: '10kb', 
    type: ['application/json', 'text/plain'] 
  }));
  app.use(express.text({ type: 'text/plain' }));

  // ── HTTP request logging ──────────────────────────────────────────────────
  if (process.env.NODE_ENV !== 'test') {
    app.use(
      morgan('combined', {
        stream: { write: (msg) => logger.http(msg.trim()) },
      })
    );
  }

  // ── Rate limiting ─────────────────────────────────────────────────────────
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: parseInt(process.env.RATE_LIMIT_MAX || '500', 10),
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Too many requests, please try again later.' },
    })
  );

  // ── Routes ────────────────────────────────────────────────────────────────
  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/events', eventsRouter);

  // ── Error handling (must come last) ───────────────────────────────────────
  app.use(notFound);
  app.use(errorHandler);

  return app;
};

module.exports = createApp;
