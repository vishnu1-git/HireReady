import { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AppContext } from '../../contexts/AppContext';
import { 
  Sun, Moon, Menu, X, LogOut, User, LayoutDashboard, 
  FileText, Briefcase, Award, MessageSquare, Shield, Users, Trophy, Bell, Code, Building2
} from 'lucide-react';
import { notificationService } from '../../services/notificationService';

export default function Navbar() {
  const { theme, toggleTheme, user, logoutUser } = useContext(AppContext);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notiOpen, setNotiOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await notificationService.getMyNotifications();
      if (res && res.success && res.data) {
        setNotifications(res.data.notifications || []);
        setUnreadCount(res.data.unreadCount || 0);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id);
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead();
      fetchNotifications();
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logoutUser();
    setDropdownOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  // Navigation Links based on authentication and roles
  const getNavLinks = () => {
    if (!user) return [];

    const base = [
      { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
      { name: 'Aptitude Test', path: '/aptitude', icon: Award },
      { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    ];

    // Candidate links
    if (user.role === 'candidate') {
      return [
        ...base,
        { name: 'Upload Resume', path: '/resume-upload', icon: FileText },
        { name: 'AI Interview', path: '/interview', icon: MessageSquare },
        { name: 'Coding Practice', path: '/coding', icon: Code },
        { name: 'Company Prep', path: '/companies', icon: Building2 },
        { name: 'Job Board', path: '/jobs', icon: Briefcase },
        { name: 'Group Discussion', path: '/group-discussion', icon: Users },
      ];
    }

    // Mentor links
    if (user.role === 'mentor') {
      return [
        ...base,
        { name: 'Mentor Dashboard', path: '/mentor', icon: MessageSquare },
      ];
    }

    // Admin links
    if (user.role === 'admin') {
      return [
        ...base,
        { name: 'Admin panel', path: '/admin', icon: Shield },
      ];
    }

    return base;
  };

  const navLinks = getNavLinks();

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      theme === 'dark' 
        ? 'glass-panel text-white shadow-lg bg-[#0b0f19]/70' 
        : 'glass-panel-light text-slate-900 shadow-md bg-white/70'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white font-bold text-lg shadow-[0_0_12px_rgba(139,92,246,0.3)] group-hover:scale-105 transition-transform">
              HR
            </div>
            <div>
              <div className="font-display font-extrabold text-xl leading-none flex items-center tracking-tight">
                HireReady
                <span className="w-2 h-2 rounded-full bg-emerald-500 ml-1 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.7)]"></span>
              </div>
              <span className="text-[10px] text-slate-400 font-medium block leading-tight tracking-wider uppercase group-hover:text-brand-400 transition-colors">
                Path to Get Hired
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                    isActive(link.path)
                      ? theme === 'dark'
                        ? 'bg-brand-600/10 text-brand-400 border border-brand-500/20'
                        : 'bg-brand-50 text-brand-600 border border-brand-100'
                      : theme === 'dark'
                        ? 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className={`p-2.5 rounded-lg border transition-all ${
                theme === 'dark'
                  ? 'border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user && (
              <div className="relative">
                <button
                  onClick={() => setNotiOpen(!notiOpen)}
                  className={`p-2.5 rounded-lg border relative transition-all ${
                    theme === 'dark'
                      ? 'border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-white'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notiOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setNotiOpen(false)}></div>
                    <div className={`absolute right-0 mt-2 w-80 rounded-xl border shadow-xl z-20 overflow-hidden ${
                      theme === 'dark'
                        ? 'bg-[#131926] border-slate-800 text-white'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}>
                      <div className={`px-4 py-3 border-b flex justify-between items-center text-xs ${
                        theme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                      }`}>
                        <span className="font-bold">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllAsRead}
                            className="text-[10px] text-brand-400 hover:underline font-bold bg-transparent border-0 cursor-pointer"
                          >
                            Mark all as read
                          </button>
                        )}
                      </div>

                      <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/20 dark:divide-slate-800">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-500">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.slice(0, 10).map((n) => (
                            <div
                              key={n._id}
                              onClick={() => {
                                if (!n.isRead) handleMarkAsRead(n._id);
                                if (n.link) {
                                  navigate(n.link);
                                  setNotiOpen(false);
                                }
                              }}
                              className={`p-3 text-left text-xs cursor-pointer transition-colors ${
                                !n.isRead
                                  ? theme === 'dark'
                                    ? 'bg-brand-600/10 hover:bg-brand-650/15'
                                    : 'bg-brand-50 hover:bg-brand-100'
                                  : theme === 'dark'
                                    ? 'hover:bg-slate-850'
                                    : 'hover:bg-slate-50'
                              }`}
                            >
                              <p className={`font-bold ${!n.isRead ? 'text-brand-400' : 'text-slate-400'}`}>
                                {n.title}
                              </p>
                              <p className={`mt-0.5 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-650'}`}>
                                {n.message}
                              </p>
                              <span className="text-[9px] text-slate-500 mt-1 block">
                                {new Date(n.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {user ? (
              /* User Dropdown */
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className={`flex items-center space-x-2 p-1.5 rounded-lg border transition-all ${
                    theme === 'dark'
                      ? 'border-slate-800 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">
                    {user.name.charAt(0)}
                  </div>
                  <span className="hidden sm:inline text-xs font-semibold max-w-[100px] truncate">{user.name}</span>
                </button>

                {dropdownOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)}></div>
                    <div className={`absolute right-0 mt-2 w-52 rounded-xl border shadow-xl z-20 overflow-hidden ${
                      theme === 'dark'
                        ? 'bg-[#131926] border-slate-800 text-white'
                        : 'bg-white border-slate-200 text-slate-900'
                    }`}>
                      <div className={`px-4 py-3 border-b text-xs ${
                        theme === 'dark' ? 'border-slate-800 text-slate-400' : 'border-slate-100 text-slate-500'
                      }`}>
                        <p className="font-bold text-slate-300">{user.name}</p>
                        <p className="truncate mt-0.5">{user.email}</p>
                        <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                          user.role === 'admin' 
                            ? 'bg-red-500/10 text-red-400 border border-red-500/20' 
                            : user.role === 'mentor' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      
                      <Link
                        to="/profile"
                        onClick={() => setDropdownOpen(false)}
                        className={`flex items-center space-x-2 px-4 py-2.5 text-xs transition-colors ${
                          theme === 'dark' ? 'hover:bg-slate-800 text-slate-300' : 'hover:bg-slate-100 text-slate-700'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" />
                        <span>Profile Settings</span>
                      </Link>

                      <button
                        onClick={handleLogout}
                        className={`w-full flex items-center space-x-2 px-4 py-2.5 text-xs transition-colors border-t text-red-400 ${
                          theme === 'dark' ? 'hover:bg-slate-800 border-slate-800' : 'hover:bg-slate-100 border-slate-100'
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Auth CTA Button */
              <Link
                to="/auth"
                className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2 overflow-hidden text-xs font-semibold text-white rounded-lg group bg-gradient-to-br from-purple-600 to-blue-500 group-hover:from-purple-600 group-hover:to-blue-500 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-blue-800 transition-transform active:scale-95 mt-2"
              >
                <span className="relative px-4 py-2 transition-all ease-in duration-75 bg-[#0b0f19] rounded-md group-hover:bg-opacity-0">
                  Join Free
                </span>
              </Link>
            )}

            {/* Mobile Hamburger Menu button */}
            <div className="md:hidden">
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className={`p-2 rounded-lg transition-all ${
                  theme === 'dark' ? 'text-slate-300 hover:bg-slate-800' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileOpen && (
        <div className={`md:hidden px-2 pt-2 pb-4 space-y-1 border-t ${
          theme === 'dark' ? 'border-slate-800 bg-[#0b0f19]' : 'border-slate-200 bg-white'
        }`}>
          {user ? (
            <>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      isActive(link.path)
                        ? theme === 'dark'
                          ? 'bg-brand-600/10 text-brand-400'
                          : 'bg-brand-50 text-brand-600'
                        : theme === 'dark'
                          ? 'text-slate-300 hover:bg-slate-850'
                          : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
              <div className={`my-2 border-t ${theme === 'dark' ? 'border-slate-850' : 'border-slate-100'}`}></div>
              <Link
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={`flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm text-slate-400 transition-all ${
                  theme === 'dark' ? 'hover:bg-slate-850' : 'hover:bg-slate-100'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Profile Settings</span>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-2 px-3 py-2.5 rounded-lg text-sm text-red-400 transition-all hover:bg-red-500/10"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <div className="px-3 py-4 text-center">
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-center px-4 py-2.5 text-sm font-semibold rounded-lg bg-gradient-to-r from-brand-600 to-indigo-500 text-white shadow-md"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
