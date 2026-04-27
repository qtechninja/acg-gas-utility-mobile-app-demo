import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Gauge, CheckCircle, CreditCard, Headphones, ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import Badge from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';

function greeting(t) {
  const h = new Date().getHours();
  if (h < 12) return `${t.home.greeting} ${t.home.morning}`;
  if (h < 18) return `${t.home.greeting} ${t.home.afternoon}`;
  return `${t.home.greeting} ${t.home.evening}`;
}

function AnnouncementCarousel({ items, lang }) {
  const [idx, setIdx] = useState(0);
  const timerRef = useRef(null);

  const start = () => {
    timerRef.current = setInterval(() => setIdx(i => (i + 1) % items.length), 5000);
  };
  const stop = () => clearInterval(timerRef.current);

  useEffect(() => {
    if (items.length <= 1) return;
    start();
    return stop;
  }, [items.length]);

  if (!items.length) return null;

  const item = items[idx];
  const title = lang === 'ar' ? item.titleAr : item.titleEn;
  const body = lang === 'ar' ? item.bodyAr : item.bodyEn;
  const isNew = new Date(item.publishedAt) > new Date(Date.now() - 7 * 24 * 3600 * 1000);

  const prev = () => setIdx(i => (i - 1 + items.length) % items.length);
  const next = () => setIdx(i => (i + 1) % items.length);

  return (
    <div
      className="relative overflow-hidden rounded-xl bg-gradient-to-r from-primary-600 to-primary-700 text-white p-5 min-h-[140px] flex flex-col"
      onMouseEnter={stop}
      onMouseLeave={start}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {isNew && (
            <span className="flex-shrink-0 bg-white/20 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
              {lang === 'ar' ? 'جديد' : 'NEW'}
            </span>
          )}
          <h3 className="text-sm font-semibold leading-snug">{title}</h3>
        </div>
        {items.length > 1 && (
          <div className="flex items-center gap-1 flex-shrink-0 ms-3">
            <button onClick={prev} className="p-1 rounded-full hover:bg-white/20 transition-colors">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button onClick={next} className="p-1 rounded-full hover:bg-white/20 transition-colors">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
      <p className="text-xs text-primary-100 leading-relaxed flex-1">{body}</p>
      {items.length > 1 && (
        <div className="flex items-center gap-1.5 mt-3">
          {items.map((_, i) => (
            <button
              key={i}
              onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all ${i === idx ? 'bg-white w-4' : 'bg-white/40 w-1.5'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function HomePage() {
  const { user, lang, t } = useApp();

  const [account, setAccount] = useState(null);
  const [statements, setStatements] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      api.get(`/account?customerId=${user.id}`),
      api.get(`/billing/statements?customerId=${user.id}&page=1&limit=3`),
      api.get('/content/announcements'),
    ])
      .then(([acc, stmts, anns]) => {
        setAccount(acc.data);
        setStatements(stmts.data);
        setAnnouncements(anns.data);
      })
      .catch(() => setError(t.errors.loadFailed))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <PageLoader />;

  if (error) {
    return (
      <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg text-red-700">
        <AlertCircle className="w-5 h-5 flex-shrink-0" />
        <span className="text-sm">{error}</span>
      </div>
    );
  }

  const displayName = lang === 'ar' ? user.nameAr : user.nameEn;
  const greet = greeting(t);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <p className="text-sm text-gray-500">{greet}</p>
        <h1 className="text-2xl font-bold text-gray-900">{displayName}</h1>
        <p className="text-xs text-gray-400 mt-0.5">{t.home.accountNumber}: {user.gasAccountId}</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Balance */}
        <div className="card card-body">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
              <Wallet className="w-5 h-5 text-amber-600" />
            </div>
            <p className="text-sm font-medium text-gray-600">{t.home.outstandingBalance}</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {lang === 'ar' ? 'درهم ' : 'AED '}{account?.totalOutstanding?.toFixed(2) ?? '0.00'}
          </p>
          {account?.unpaidCount > 0 && (
            <p className="text-xs text-amber-600 mt-1">
              {lang === 'ar'
                ? `${account.unpaidCount} فاتورة غير مدفوعة`
                : `${account.unpaidCount} unpaid bill${account.unpaidCount > 1 ? 's' : ''}`}
            </p>
          )}
        </div>

        {/* Last reading */}
        <div className="card card-body">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
              <Gauge className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-sm font-medium text-gray-600">{t.home.lastReading}</p>
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {account?.lastReading ?? '—'} <span className="text-sm font-normal text-gray-500">{t.home.m3}</span>
          </p>
          {account?.lastReadingPeriod && (
            <p className="text-xs text-gray-400 mt-1">{account.lastReadingPeriod}</p>
          )}
        </div>

        {/* Account status */}
        <div className="card card-body">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-emerald-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600" />
            </div>
            <p className="text-sm font-medium text-gray-600">{t.home.accountStatus}</p>
          </div>
          <div className="mt-1">
            <Badge status="Active" label={t.home.active} />
          </div>
          <p className="text-xs text-gray-400 mt-2">{user.mobile}</p>
        </div>
      </div>

      {/* Announcements */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-3">{t.home.announcements}</h2>
        {announcements.length > 0
          ? <AnnouncementCarousel items={announcements} lang={lang} />
          : <p className="text-sm text-gray-400">{t.home.noAnnouncements}</p>
        }
      </section>

      {/* Quick actions */}
      <section>
        <h2 className="text-base font-semibold text-gray-900 mb-3">{t.home.quickActions}</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/payment"
            className="card card-body flex flex-col items-center gap-2 text-center hover:border-primary-300 hover:shadow-md transition-all duration-200"
          >
            <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-primary-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">{t.home.payBill}</span>
          </Link>
          <Link
            to="/service-requests"
            className="card card-body flex flex-col items-center gap-2 text-center hover:border-primary-300 hover:shadow-md transition-all duration-200"
          >
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <Headphones className="w-5 h-5 text-emerald-600" />
            </div>
            <span className="text-sm font-medium text-gray-900">{t.home.newRequest}</span>
          </Link>
        </div>
      </section>

      {/* Recent statements */}
      {statements.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900">
              {lang === 'ar' ? 'آخر الكشوف' : 'Recent Statements'}
            </h2>
            <Link to="/billing" className="text-xs text-primary-600 font-medium hover:underline">
              {t.home.viewBilling} →
            </Link>
          </div>
          <div className="card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.period}</th>
                  <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.amount}</th>
                  <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.status}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {statements.map(s => (
                  <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900 font-medium">{s.periodLabel}</td>
                    <td className="px-4 py-3 text-end text-gray-700">AED {s.amountAED.toFixed(2)}</td>
                    <td className="px-4 py-3 text-end">
                      <Badge status={s.status} label={t.status[s.status] || s.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
