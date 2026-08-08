import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import AppErrorBoundary from '../shared/components/AppErrorBoundary.tsx';
import './index.css';

// Global error handlers to prevent silent unhandled dynamic import promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.warn('Unhandled Promise Rejection caught:', event.reason);
  if (
    event.reason?.message?.includes('import') ||
    event.reason?.message?.includes('chunk') ||
    event.reason?.message?.includes('dynamically imported module')
  ) {
    if (!sessionStorage.getItem('matrix_unhandled_reload')) {
      sessionStorage.setItem('matrix_unhandled_reload', 'true');
      window.location.reload();
    }
  }
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
);

