require('dotenv').config();

const createApp = require('./app');
const connectDB = require('./config/db');
const logger = require('./utils/logger');

const PORT = parseInt(process.env.PORT || '5000', 10);

const bootstrap = async () => {
  await connectDB();

  const app = createApp();

  const server = app.listen(PORT, () => {
    logger.info(`Server started`, {
      port: PORT,
      env: process.env.NODE_ENV || 'development',
    });
  });

  // ── Graceful shutdown ─────────────────────────────────────────────────────
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
    // Force exit after 10s if connections linger
    setTimeout(() => process.exit(1), 10_000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection', { reason });
    process.exit(1);
  });
};

bootstrap();
