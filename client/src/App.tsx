import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { SharePage } from './pages/SharePage';
import { AboutModal } from './components/AboutModal';
import type { ServerInfo } from './types';
import { fetchServerInfo } from './services/api';

export function App() {
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);
  const [currentShareId, setCurrentShareId] = useState<string | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  // Parse path on initial load and route changes
  const checkRoute = () => {
    const pathname = window.location.pathname;
    const match = pathname.match(/^\/share\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      setCurrentShareId(match[1]);
    } else {
      setCurrentShareId(null);
    }
  };

  useEffect(() => {
    checkRoute();

    window.addEventListener('popstate', checkRoute);
    return () => window.removeEventListener('popstate', checkRoute);
  }, []);

  // Fetch server info
  useEffect(() => {
    fetchServerInfo()
      .then(info => setServerInfo(info))
      .catch(err => {
        console.warn('Could not fetch server info initially:', err);
      });
  }, []);

  const navigateToHome = () => {
    window.history.pushState({}, '', '/');
    setCurrentShareId(null);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Header 
        serverInfo={serverInfo}
        onOpenAbout={() => setIsAboutOpen(true)}
        onReset={navigateToHome}
      />

      <div style={{ flex: 1 }}>
        {currentShareId ? (
          <SharePage 
            shareId={currentShareId}
            onGoHome={navigateToHome}
          />
        ) : (
          <Home serverInfo={serverInfo} />
        )}
      </div>

      <AboutModal 
        isOpen={isAboutOpen}
        onClose={() => setIsAboutOpen(false)}
      />
    </div>
  );
}

export default App;
