import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './responsive.css';
import { App } from './app/App';
import { markEnvironment } from './app/environment';

markEnvironment(import.meta.env.VITE_APP_ENV);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
