import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineLogout,
  HiOutlineBell,
  HiOutlineExternalLink,
  HiOutlineMenu,
  HiOutlineX
} from 'react-icons/hi';

export default function Navbar({ onToggleSidebar, isSidebarOpen }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="h-16 bg-white border-b border-dark-100 flex items-center justify-between px-3 sm:px-6 sticky top-0 z-30 shadow-sm">
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Mobile Hamburger Menu Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 -ml-1 text-dark-600 hover:text-dark-900 hover:bg-dark-100 rounded-xl md:hidden transition-colors"
          title={isSidebarOpen ? 'Close Menu' : 'Open Menu'}
        >
          {isSidebarOpen ? (
            <HiOutlineX className="w-6 h-6 text-dark-800" />
          ) : (
            <HiOutlineMenu className="w-6 h-6 text-dark-800" />
          )}
        </button>

        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-600 to-primary-400 flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0">
          DF
        </div>
        <div>
          <h1 className="font-bold text-dark-900 tracking-tight text-base sm:text-lg leading-tight">
            DineFlow
          </h1>
          <p className="text-[11px] text-dark-400 font-medium hidden sm:block">
            Restaurant Administration
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="flex items-center gap-1 text-xs font-semibold px-2.5 sm:px-3 py-1.5 rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 border border-orange-200 transition-colors"
          title="Open Customer Ordering Page"
        >
          <HiOutlineExternalLink className="w-4 h-4" />
          <span className="hidden sm:inline">Customer Menu</span>
        </Link>

        <button
          type="button"
          className="p-2 text-dark-400 hover:text-dark-700 hover:bg-dark-50 rounded-lg transition-colors relative hidden xs:block"
          title="Notifications"
        >
          <HiOutlineBell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary-500 rounded-full"></span>
        </button>

        <div className="h-6 w-px bg-dark-200 hidden xs:block"></div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-semibold text-sm">
              {user?.username ? user.username.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-sm font-semibold text-dark-800 leading-none">
                {user?.username || 'Admin'}
              </p>
              <span className="text-xs text-primary-600 font-medium capitalize">
                {user?.role ? user.role.toLowerCase().replace('_', ' ') : 'Administrator'}
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-medium text-dark-500 hover:text-accent-500 hover:bg-accent-50 px-2.5 sm:px-3 py-1.5 rounded-lg border border-dark-200 hover:border-accent-200 transition-colors"
            title="Log Out"
          >
            <HiOutlineLogout className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
