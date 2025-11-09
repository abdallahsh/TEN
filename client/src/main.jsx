import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Initialize Telegram WebApp
const initializeWebApp = () => {
  return new Promise((resolve) => {
    if (window.Telegram?.WebApp) {
      console.log('WebApp found, initializing...');
      try {
        window.Telegram.WebApp.ready();
        window.Telegram.WebApp.expand();
        resolve(window.Telegram.WebApp);
      } catch (error) {
        console.error('WebApp initialization error:', error);
        resolve(null);
      }
    } else {
      console.log('WebApp not found, running in development mode');
      resolve(null);
    }
  });
};

// Mount app with initialized WebApp
const mountApp = async () => {
  try {
    // Wait for WebApp to initialize
    const webApp = await initializeWebApp();
    console.log('Mounting app with WebApp:', webApp);

    const rootElement = document.getElementById('root');
    if (!rootElement) {
      throw new Error('Root element not found');
    }

    ReactDOM.createRoot(rootElement).render(
      <React.StrictMode>
        <App telegramWebApp={webApp} />
      </React.StrictMode>
    );

  } catch (error) {
    console.error('Mount error:', error);
  }
};

// Start mounting when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', mountApp);
} else {
  mountApp();
}
