import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { ErrorBoundary } from './components/ErrorBoundary'
import './index.css'
import App from './App'

// React 19 hoists page metadata; remove only the non-JavaScript HTML fallback first.
document.querySelectorAll('[data-rentify-fallback]').forEach(node=>node.remove());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </HelmetProvider>
  </StrictMode>,
)
