import { useAuth } from '../../context/AuthContext';
import { LogOut, User } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white shadow-sm border-b">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-gray-800">Welcome back, {user?.username}</h2>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="flex items-center text-gray-600">
            <User className="w-5 h-5 mr-2" />
            <span className="text-sm font-medium">Admin</span>
          </div>
          
          <button
            onClick={logout}
            className="flex items-center px-4 py-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5 mr-2" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
