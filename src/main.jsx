import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import './index.css';
import App from './App.jsx';

const rootElement = document.getElementById('root');
const hasPreRenderedHtml = Boolean(rootElement && rootElement.hasChildNodes());

const app = (
  <StrictMode>
    <HelmetProvider>
      <App isPreRendered={hasPreRenderedHtml} />
    </HelmetProvider>
  </StrictMode>
);

if (hasPreRenderedHtml) {
  hydrateRoot(rootElement, app);
} else {
  createRoot(rootElement).render(app);
}
