import {createRoot} from 'react-dom/client';
import './index.css';

const root = createRoot(document.getElementById('root')!);
const { pathname } = window.location;

if (pathname === '/admin' || pathname.startsWith('/admin/')) {
  import('./admin/AdminApp').then(({ AdminApp }) => root.render(<AdminApp />));
} else {
  import('./App').then(({ default: App }) => root.render(<App />));
}
