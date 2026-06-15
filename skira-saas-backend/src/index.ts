import 'dotenv/config';
import { createApp } from './app';
import { Config } from './config';
import { systemLogger } from './lib/logger';

// Create application instance
const app = createApp({
  modular: process.env['USE_MODULAR_ARCHITECT'] === 'true',
  enableOAuth: true,
  enableTelemetry: true,
  enableSwagger: true,
  enableRateLimit: true,
  enableSecurity: true,
});

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  systemLogger.info('Received SIGTERM, shutting down gracefully...', {
    event: 'shutdown',
    signal: 'SIGTERM',
  });
  await app.shutdown();
  systemLogger.info('Application shutdown complete', {
    event: 'shutdown_complete',
  });
  process.exit(0);
});

process.on('SIGINT', async () => {
  systemLogger.info('Received SIGINT, shutting down gracefully...', {
    event: 'shutdown',
    signal: 'SIGINT',
  });
  await app.shutdown();
  systemLogger.info('Application shutdown complete', {
    event: 'shutdown_complete',
  });
  process.exit(0);
});

// Start the application
app.start(Config.PORT).catch(error => {
  systemLogger.fatal('Failed to start application', error, {
    event: 'startup_failure',
    port: Config.PORT,
  });
  process.exit(1);
});
