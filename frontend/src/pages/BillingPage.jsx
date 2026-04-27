import { useState, useEffect } from 'react';
import { FileText, Download, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Loading';
import BarChart from '../components/ui/BarChart';

const MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function getChartData(statements) {
  return statements
    .slice(0, 6)
    .reverse()
    .map(s => ({
      label: s.periodLabel.split(' ')[0].slice(0, 3),
      value: s.consumptionM3,
    }));
}

export default function BillingPage() {
  const { user, lang, t, showToast } = useApp();

  const [statements, setStatements] = useState([]);
  const [allStatements, setAllStatements] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(null);

  const PAGE_SIZE = 8;

  const fetchPage = (page) => {
    setLoading(true);
    api.get(`/billing/statements?customerId=${user.id}&page=${page}&limit=${PAGE_SIZE}`)
      .then(res => {
        setStatements(res.data);
        setPagination(res.pagination);
      })
      .catch(() => setError(t.errors.loadFailed))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) return;
    // Fetch first 6 for chart
    api.get(`/billing/statements?customerId=${user.id}&page=1&limit=6`)
      .then(res => setAllStatements(res.data))
      .catch(() => {});
    fetchPage(1);
  }, [user]);

  const handleDownload = async (id, label) => {
    setDownloading(id);
    try {
      await api.get(`/billing/statements/${id}/pdf`);
      showToast(
        lang === 'ar'
          ? `تمت محاكاة تحميل PDF لـ ${label}`
          : `PDF download simulated for ${label}`,
        'success'
      );
    } catch {
      showToast(t.errors.loadFailed, 'error');
    } finally {
      setDownloading(null);
    }
  };

  const chartData = getChartData(allStatements);

  return (
    <div className="space-y-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">{t.billing.title}</h1>

      {/* Chart */}
      {chartData.length > 0 && (
        <div className="card card-body">
          <BarChart data={chartData} label={t.billing.chartTitle} />
        </div>
      )}

      {/* Statements table */}
      <div className="card overflow-hidden">
        {loading ? (
          <PageLoader />
        ) : error ? (
          <div className="flex items-center gap-2 p-6 text-red-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm">{error}</span>
          </div>
        ) : statements.length === 0 ? (
          <EmptyState
            icon={FileText}
            title={lang === 'ar' ? 'لا توجد كشوف' : 'No Statements'}
            message={t.billing.noStatements}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-start text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.period}</th>
                    <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.consumption}</th>
                    <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.amount}</th>
                    <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">{t.billing.dueDate}</th>
                    <th className="px-4 py-3 text-center text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.status}</th>
                    <th className="px-4 py-3 text-end text-xs font-semibold text-gray-500 uppercase tracking-wide">{t.billing.actions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {statements.map((s, i) => (
                    <tr key={s.id} className={`hover:bg-gray-50 transition-colors ${i % 2 === 0 ? '' : 'bg-gray-50/40'}`}>
                      <td className="px-4 py-3 font-medium text-gray-900 whitespace-nowrap">{s.periodLabel}</td>
                      <td className="px-4 py-3 text-end text-gray-600">{s.consumptionM3} m³</td>
                      <td className="px-4 py-3 text-end font-semibold text-gray-900">AED {s.amountAED.toFixed(2)}</td>
                      <td className="px-4 py-3 text-end text-gray-500 hidden sm:table-cell whitespace-nowrap">
                        {new Date(s.dueDate).toLocaleDateString('en-AE', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge status={s.status} label={t.status[s.status] || s.status} />
                      </td>
                      <td className="px-4 py-3 text-end">
                        <button
                          onClick={() => handleDownload(s.id, s.periodLabel)}
                          disabled={downloading === s.id}
                          className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-800 font-medium transition-colors disabled:opacity-50"
                        >
                          {downloading === s.id
                            ? <svg className="animate-spin w-3.5 h-3.5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                            : <Download className="w-3.5 h-3.5" />
                          }
                          <span className="hidden sm:inline">{t.billing.download}</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <p className="text-xs text-gray-500">
                  {t.billing.page} {pagination.page} {t.billing.of} {pagination.pages} &nbsp;·&nbsp; {pagination.total} {lang === 'ar' ? 'كشف' : 'statements'}
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => fetchPage(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    {t.billing.previous}
                  </button>
                  <button
                    onClick={() => fetchPage(pagination.page + 1)}
                    disabled={pagination.page >= pagination.pages}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    {t.billing.next}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
