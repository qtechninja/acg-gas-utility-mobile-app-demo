import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, AlertCircle, Languages } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';

export default function LoginPage() {
  const { user, lang, t, login, toggleLang } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('uaepass'); // 'uaepass' | 'email'
  const [email, setEmail] = useState('');
  const [gasAccountId, setGasAccountId] = useState('');
  const [loading, setLoading] = useState(false);
  const [uaePassLoading, setUaePassLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) navigate('/', { replace: true });
  }, [user, navigate]);

  const handleUaePass = async () => {
    setUaePassLoading(true);
    setError('');
    try {
      await new Promise(r => setTimeout(r, 1200)); // simulate OAuth redirect
      const res = await api.post('/auth/uaepass/simulate', {});
      login(res.data);
      navigate('/');
    } catch (e) {
      setError(t.errors.loginFailed);
    } finally {
      setUaePassLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email && !gasAccountId) {
      setError(t.errors.required);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const body = email ? { email } : { gasAccountId };
      const res = await api.post('/auth/login', body);
      login(res.data);
      navigate('/');
    } catch (e) {
      setError(t.errors.loginFailed);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-blue-50 flex flex-col items-center justify-center p-4">
      {/* Language toggle */}
      <div className="absolute top-4 end-4">
        <button
          onClick={toggleLang}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 transition-colors shadow-sm"
        >
          <Languages className="w-3.5 h-3.5" />
          {lang === 'en' ? 'عربي' : 'English'}
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Logo card */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-600 rounded-2xl shadow-lg mb-4">
            <Flame className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{t.login.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{t.login.subtitle}</p>
        </div>

        <div className="card card-body">
          {/* UAE PASS button */}
          <button
            onClick={handleUaePass}
            disabled={uaePassLoading}
            className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl font-semibold text-white text-sm transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed mb-6"
            style={{ background: uaePassLoading ? '#009044' : '#00B050' }}
          >
            {uaePassLoading ? (
              <>
                <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>{t.login.linking}</span>
              </>
            ) : (
              <>
                {/* UAE PASS logo representation */}
                <div className="bg-white rounded px-2 py-0.5 flex items-center gap-1">
                  <span className="text-[#00B050] font-black text-xs tracking-tight">UAE</span>
                  <span className="text-gray-700 font-black text-xs tracking-tight">PASS</span>
                </div>
                <span>{t.login.uaePass}</span>
              </>
            )}
          </button>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 bg-white text-xs text-gray-400">{t.login.or}</span>
            </div>
          </div>

          {/* Tab switcher */}
          <div className="flex gap-1 bg-gray-100 p-1 rounded-lg mb-4">
            <button
              onClick={() => setMode('email')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                mode === 'email' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.login.email}
            </button>
            <button
              onClick={() => setMode('gasAccountId')}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                mode === 'gasAccountId' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {t.login.gasAccountId}
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {mode === 'email' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.login.email}</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@email.ae"
                  className="input-field"
                  autoComplete="email"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.login.gasAccountId}</label>
                <input
                  type="text"
                  value={gasAccountId}
                  onChange={e => setGasAccountId(e.target.value)}
                  placeholder="ACG-2024-001-789"
                  className="input-field"
                />
              </div>
            )}

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? (
                <><svg className="animate-spin w-4 h-4 me-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Signing in…</>
              ) : t.login.signIn}
            </button>
          </form>
        </div>

        {/* Demo hint */}
        <p className="text-center text-xs text-gray-400 mt-4">{t.login.demoHint}</p>
      </div>
    </div>
  );
}
