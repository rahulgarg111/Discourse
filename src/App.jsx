import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth, useAuthListener } from './hooks/useAuth';
import Navbar from './components/layout/Navbar';
import AuthPage from './pages/AuthPage';
import DiscoverPage from './pages/DiscoverPage';
import CommunityPage from './pages/CommunityPage';
import './App.css';

const Protected = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) return <Navigate to="/auth" state={{ from: location }} replace />;
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  );
};

function App() {
  useAuthListener();
  const { isAuthenticated, authReady } = useAuth();
  const location = useLocation();

  if (!authReady) {
    return (
      <div className="app-loading">
        <div className="spinner" />
      </div>
    );
  }

  const afterLogin = location.state?.from?.pathname || '/communities';

  return (
    <div className="app">
      <Routes>
        <Route path="/auth" element={isAuthenticated ? <Navigate to={afterLogin} replace /> : <AuthPage />} />
        <Route path="/communities" element={<Protected><DiscoverPage /></Protected>} />
        <Route path="/c/:communityId" element={<Protected><CommunityPage /></Protected>} />
        {/* Old URL kept working */}
        <Route path="/dashboard" element={<Navigate to="/communities" replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/communities' : '/auth'} replace />} />
      </Routes>
    </div>
  );
}

export default App;
