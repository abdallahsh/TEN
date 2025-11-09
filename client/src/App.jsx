import { ChakraProvider } from '@chakra-ui/react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import CreateFeedForm from './components/CreateFeed/CreateFeedForm';
import React, { useEffect, useState } from 'react';

function App({ telegramWebApp }) {
  const [webAppReady, setWebAppReady] = useState(false);

  useEffect(() => {
    console.log('App mounting with WebApp:', telegramWebApp);
    
    if (telegramWebApp) {
      try {
        // Ensure WebApp is ready
        if (!telegramWebApp.isExpanded) {
          telegramWebApp.expand();
        }
        setWebAppReady(true);
      } catch (error) {
        console.error('Error initializing WebApp:', error);
      }
    } else {
      // Development fallback
      setWebAppReady(true);
      console.log('Running without Telegram WebApp (development mode)');
    }
  }, [telegramWebApp]);

  if (!webAppReady) {
    return null; // Or loading indicator
  }

  return (
    <ChakraProvider>
      <Router>
        <Routes>
          <Route 
            path="/" 
            element={<Navigate to="/newfeed" replace />} 
          />
          <Route 
            path="/newfeed" 
            element={<CreateFeedForm webApp={telegramWebApp} />} 
          />
        </Routes>
      </Router>
    </ChakraProvider>
  );
}

// Simple error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('React error boundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export default App;
