import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { T } from '../lib/translations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('acg_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [lang, setLang] = useState(() => {
    const stored = localStorage.getItem('acg_lang');
    return stored || 'en';
  });

  const [toast, setToast] = useState(null);

  const t = T[lang] || T.en;

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    localStorage.setItem('acg_lang', lang);
  }, [lang]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('acg_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('acg_user');
    }
  }, [user]);

  const login = useCallback((customer) => {
    setUser(customer);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('acg_user');
  }, []);

  const toggleLang = useCallback(() => {
    setLang(prev => prev === 'en' ? 'ar' : 'en');
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
  }, []);

  const hideToast = useCallback(() => {
    setToast(null);
  }, []);

  return (
    <AppContext.Provider value={{ user, lang, t, toast, login, logout, toggleLang, showToast, hideToast }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
