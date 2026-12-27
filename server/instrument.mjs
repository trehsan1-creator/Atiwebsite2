import * as Sentry from '@sentry/node';

const dsn = process.env.SENTRY_DSN?.trim();

if (dsn) {
  Sentry.init({
    dsn,
    environment:
      process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'development',
    release: process.env.SENTRY_RELEASE || undefined,
    integrations: [
      Sentry.expressIntegration({ shouldHandleError: false }),
      Sentry.consoleLoggingIntegration({ levels: ['warn', 'error'] }),
    ],
    // Full trace capture locally for verification; conservative rate in production.
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    dataCollection: {
      userInfo: false,
    },
  });
}
