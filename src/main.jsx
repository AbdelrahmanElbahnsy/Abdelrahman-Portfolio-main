import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'

/* ─── Lenis Smooth Scroll ────────────────────────────────────────────────── */
// Deferred to idle time so Lenis/GSAP stay out of the first paint path;
// sections register ScrollTrigger themselves when they mount.
const startSmoothScroll = () => {
  import('./utils/smoothScroll').then(({ initLenis }) => initLenis());
};
if ('requestIdleCallback' in window) {
  requestIdleCallback(startSmoothScroll, { timeout: 1500 });
} else {
  setTimeout(startSmoothScroll, 300);
}

/* ─── Styles ─────────────────────────────────────────────────────────────── */
import './index.css'

import App from './App.jsx'
import { crudService } from './cms/services/crudService'

import { LanguageProvider } from './i18n/LanguageContext'
import { AppearanceProvider } from './context/AppearanceContext'
import { VisitorPreferencesProvider } from './context/VisitorPreferencesContext'

if (import.meta.env.DEV) {
  window.crudService = crudService;
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AppearanceProvider>
        <VisitorPreferencesProvider>
          <LanguageProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </LanguageProvider>
        </VisitorPreferencesProvider>
      </AppearanceProvider>
    </BrowserRouter>
  </React.StrictMode>
)