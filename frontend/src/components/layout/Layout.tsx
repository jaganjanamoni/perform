import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Alert from '../common/Alert';
import { useAuth } from '../../context/AuthContext';

const Layout = () => {
  const { isAuthenticated } = useAuth();
  const currentPort = typeof window !== 'undefined' ? window.location.port : '';
  const showPortAlert =
    !import.meta.env.DEV &&
    currentPort &&
    currentPort !== '5100' &&
    ['127.0.0.1', 'localhost'].includes(window.location.hostname);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        {showPortAlert && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-6 py-4">
            <Alert
              type="warning"
              message={`App started on non-default port ${currentPort}. If you expect port 5100, close other copies or set PORT before launching.`}
            />
          </div>
        )}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
