import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Headphones, AlertCircle, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import EmptyState from '../components/ui/EmptyState';
import { PageLoader } from '../components/ui/Loading';
import { CATEGORIES_EN, translateCategory } from '../lib/translations';

function RequestForm({ onClose, onSuccess, t, lang, customerId }) {
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e = {};
    if (!category) e.category = t.errors.required;
    if (description.trim().length < 10) e.description = t.errors.minLength(10);
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/service-requests', {
        customerId,
        category,
        descriptionEn: description.trim(),
      });
      onSuccess(res.data);
    } catch {
      setErrors(p => ({ ...p, form: t.errors.submitFailed }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.requests.category}</label>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className={`input-field ${errors.category ? 'border-red-400' : ''}`}
        >
          <option value="">{t.requests.selectCategory}</option>
          {CATEGORIES_EN.map((cat, i) => (
            <option key={cat} value={cat}>
              {lang === 'ar' ? t.requests.categories[i] : cat}
            </option>
          ))}
        </select>
        {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.requests.description}</label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={4}
          placeholder={t.requests.descriptionPlaceholder}
          className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
        />
        <div className="flex items-center justify-between mt-1">
          {errors.description
            ? <p className="text-xs text-red-600">{errors.description}</p>
            : <span />
          }
          <span className="text-xs text-gray-400">{description.length} / 500</span>
        </div>
      </div>

      {errors.form && (
        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-700">{errors.form}</p>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        <button type="button" onClick={onClose} className="btn-secondary flex-1">
          {lang === 'ar' ? 'إلغاء' : 'Cancel'}
        </button>
        <button type="submit" disabled={submitting} className="btn-primary flex-1">
          {submitting ? (
            <><svg className="animate-spin w-4 h-4 me-2" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>{t.requests.submitting}</>
          ) : t.requests.submit}
        </button>
      </div>
    </form>
  );
}

export default function ServiceRequestsPage() {
  const { user, lang, t, showToast } = useApp();

  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get(`/service-requests?customerId=${user.id}`)
      .then(res => setRequests(res.data))
      .catch(() => setError(t.errors.loadFailed))
      .finally(() => setLoading(false));
  }, [user]);

  const handleSuccess = (newRequest) => {
    setRequests(prev => [newRequest, ...prev]);
    setModalOpen(false);
    showToast(t.requests.successMsg, 'success');
  };

  const filters = [
    { key: 'all',        label: t.requests.all },
    { key: 'Open',       label: t.requests.filterOpen },
    { key: 'In Progress',label: t.requests.filterInProgress },
    { key: 'Resolved',   label: t.requests.filterResolved },
  ];

  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

  const fmtDate = (dt) =>
    new Date(dt).toLocaleDateString(lang === 'ar' ? 'ar-AE' : 'en-AE', {
      day: 'numeric', month: 'short', year: 'numeric',
    });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t.requests.title}</h1>
        <button onClick={() => setModalOpen(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">{t.requests.newRequest}</span>
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
              filter === f.key ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            {f.label}
            {f.key !== 'all' && (
              <span className="ms-1 text-gray-400">
                ({requests.filter(r => r.status === f.key).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <PageLoader />
      ) : error ? (
        <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Headphones}
          title={lang === 'ar' ? 'لا توجد طلبات' : 'No Requests'}
          message={t.requests.noRequests}
          action={
            <button onClick={() => setModalOpen(true)} className="btn-primary">
              {t.requests.newRequest}
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map(req => (
            <Link
              key={req.id}
              to={`/service-requests/${req.id}`}
              className="card card-body flex items-center justify-between gap-4 hover:border-gray-300 hover:shadow-md transition-all duration-200 group block"
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Headphones className="w-4 h-4 text-gray-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge status={req.status} label={t.status[req.status] || req.status} />
                    <span className="text-xs text-gray-400">#{req.id}</span>
                  </div>
                  <p className="text-sm font-semibold text-gray-900">
                    {translateCategory(req.category, lang)}
                  </p>
                  <p className="text-xs text-gray-500 truncate mt-0.5">{req.descriptionEn}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {t.requests.created}: {fmtDate(req.createdAt)}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0 group-hover:text-gray-600 transition-colors" />
            </Link>
          ))}
        </div>
      )}

      {/* New request modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.requests.newRequest}
      >
        <RequestForm
          onClose={() => setModalOpen(false)}
          onSuccess={handleSuccess}
          t={t}
          lang={lang}
          customerId={user?.id}
        />
      </Modal>
    </div>
  );
}
