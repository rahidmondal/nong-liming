import App from '@/App';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import { requestPersistentStorage } from '@/lib/persist-storage';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Root element not found');
}

void requestPersistentStorage();

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
