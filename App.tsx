
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import AdminPage from './pages/AdminPage';
import SearchPage from './pages/SearchPage';
import MyListPage from './pages/MyListPage';
import ProfilePage from './pages/ProfilePage';
import UserSidebar from './components/UserSidebar';
import WatchPage from './pages/WatchPage';
import InfoPage from './pages/InfoPage';
import MaintenancePage from './pages/MaintenancePage';
import { api } from './services/mockApi';
import { AppSettings } from './types';
import { MenuIcon } from './components/icons';
import { Logo } from './components/Logo';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <HashRouter>
        <ScrollToTop />
        <Main />
      </HashRouter>
    </AuthProvider>
  );
};

const UserLayout: React.FC<{children?: React.ReactNode}> = ({ children }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-dukestar-black flex flex-col">
      <UserSidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      
      {/* Shared Header for Logged In Users */}
      <header className="sticky top-0 z-30 bg-black/80 backdrop-blur-md border-b border-white/10 p-4">
        <div className="flex items-center justify-start gap-4">
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="p-2 bg-dukestar-dark-brown rounded-md text-white hover:bg-dukestar-red transition-colors"
            aria-label="Open Menu"
          >
            <MenuIcon className="w-6 h-6" />
          </button>
          <Logo />
        </div>
      </header>

      <div className="w-full flex-grow">
         {children}
      </div>

      <Footer />
    </div>
  );
};

const Main: React.FC = () => {
  const { user } = useAuth();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // FIX: Force redirect to Landing Page if app loads on an info page (Terms, Privacy) 
  // while logged out. This solves the issue of the browser "remembering" the Terms page.
  useEffect(() => {
    if (!user && location.pathname.startsWith('/info')) {
      navigate('/', { replace: true });
    }
  }, []);

  useEffect(() => {
    api.getSettings()
      .then(setSettings)
      .finally(() => setLoadingSettings(false));
  }, []);

  if (loadingSettings) {
    return <div className="bg-dukestar-black h-screen w-screen flex items-center justify-center text-white">Loading...</div>;
  }

  if (settings?.maintenanceMode) {
    // Allow admins to access the app even in maintenance mode.
    if (user?.role !== 'admin') {
      // For all non-admins (including logged-out users), show the maintenance page.
      return (
        <Routes>
          <Route path="*" element={<MaintenancePage />} />
        </Routes>
      );
    }
  }

  return (
    <Routes>
      {/* Root Route: Landing Page if not logged in, else redirect to role-specific home */}
      <Route path="/" element={!user ? <LandingPage /> : <Navigate to={user.role === 'admin' ? '/admin' : '/home'} replace />} />
      
      {/* Public Info Pages */}
      <Route path="/info/:pageId" element={<InfoPage />} />

      {/* User Routes */}
      <Route path="/home" element={user && user.role === 'user' ? <UserLayout><HomePage /></UserLayout> : <Navigate to="/" replace />} />
      <Route path="/search" element={user && user.role === 'user' ? <UserLayout><SearchPage /></UserLayout> : <Navigate to="/" replace />} />
      <Route path="/my-list" element={user && user.role === 'user' ? <UserLayout><MyListPage /></UserLayout> : <Navigate to="/" replace />} />
      <Route path="/profile" element={user && user.role === 'user' ? <UserLayout><ProfilePage /></UserLayout> : <Navigate to="/" replace />} />

      {/* Route without Sidebar for immersive watching */}
      <Route path="/watch/:movieId" element={user && user.role === 'user' ? <WatchPage /> : <Navigate to="/" replace />} />

      {/* Admin Route */}
      <Route path="/admin" element={user && user.role === 'admin' ? <AdminPage /> : <Navigate to="/" replace />} />
      
      {/* Catch all - redirect to root */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
