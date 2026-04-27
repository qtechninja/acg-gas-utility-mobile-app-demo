import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Flame, LayoutDashboard, Receipt, CreditCard, Headphones, LogOut, Menu, X, Languages } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Toast from './ui/Toast';

export default function Layout({ children }) {
  const { user, lang, t, logout, toggleLang } = useApp();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/',                  label: t.nav.home,     Icon: LayoutDashboard },
    { to: '/billing',           label: t.nav.billing,  Icon: Receipt },
    { to: '/payment',           label: t.nav.payment,  Icon: CreditCard },
    { to: '/service-requests',  label: t.nav.requests, Icon: Headphones },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-primary-50 text-primary-700'
        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top nav */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <NavLink to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <Flame className="w-5 h-5 text-white" />
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-gray-900 leading-none">ACG</p>
                <p className="text-xs text-gray-500 leading-none">{lang === 'ar' ? 'شركة غاز أبوظبي' : 'Gas Utility'}</p>
              </div>
            </NavLink>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ to, label, Icon }) => (
                <NavLink key={to} to={to} end={to === '/'} className={linkClass}>
                  <Icon className="w-4 h-4" />
                  {label}
                </NavLink>
              ))}
            </nav>

            {/* Right controls */}
            <div className="flex items-center gap-2">
              {/* Language toggle */}
              <button
                onClick={toggleLang}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
                title="Toggle language"
              >
                <Languages className="w-3.5 h-3.5" />
                {lang === 'en' ? 'عربي' : 'English'}
              </button>

              {/* User avatar */}
              {user && (
                <div className="hidden sm:flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-xs font-bold text-primary-700">
                      {(lang === 'ar' ? user.nameAr : user.nameEn).charAt(0)}
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-xs font-semibold text-gray-900 leading-none">
                      {lang === 'ar' ? user.nameAr : user.nameEn}
                    </p>
                    <p className="text-xs text-gray-400 leading-none mt-0.5">{user.gasAccountId}</p>
                  </div>
                </div>
              )}

              <button
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t.nav.logout}
              </button>

              {/* Mobile hamburger */}
              <button
                onClick={() => setMobileOpen(v => !v)}
                className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100 transition-colors"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white pb-3 px-4 space-y-1">
            {navItems.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={linkClass}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t.nav.logout}
            </button>
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      <Toast />
    </div>
  );
}
