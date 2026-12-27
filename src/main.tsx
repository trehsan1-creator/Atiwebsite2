import './instrument';
import { createRoot } from 'react-dom/client';
import * as Sentry from '@sentry/react';
import './index.css';

const root = createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler((error, errorInfo) => {
    console.error('Uncaught error', error, errorInfo.componentStack);
  }),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
});
const { pathname } = window.location;

if (pathname === '/admin' || pathname.startsWith('/admin/')) {
  import('./admin/AdminApp').then(({ AdminApp }) => root.render(<AdminApp />));
} else {
  import('./App').then(({ default: App }) => root.render(<App />));
}
