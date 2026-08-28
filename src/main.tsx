import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Safely suppress benign ResizeObserver loop notifications common in responsive code editors
const isResizeObserverError = (msg?: string | null) => {
  if (!msg) return false;
  return (
    msg.includes('ResizeObserver loop completed with undelivered notifications') ||
    msg.includes('ResizeObserver loop limit exceeded') ||
    msg.includes('ResizeObserver')
  );
};

window.addEventListener('error', (e) => {
  if (isResizeObserverError(e.message) || isResizeObserverError(e.error?.message)) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
});

window.addEventListener('unhandledrejection', (e) => {
  if (isResizeObserverError(e.reason?.message) || isResizeObserverError(String(e.reason))) {
    e.stopImmediatePropagation();
    e.preventDefault();
  }
});

const originalOnError = window.onerror;
window.onerror = function (msg, url, line, col, error) {
  if (typeof msg === 'string' && isResizeObserverError(msg)) {
    return true;
  }
  if (originalOnError) {
    return originalOnError.call(window, msg, url, line, col, error);
  }
  return false;
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

