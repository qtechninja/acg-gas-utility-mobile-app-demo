import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Headphones, AlertCircle, CheckCircle, Clock, Circle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import Badge from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';
import { translateCategory } from '../lib/translations';

const STATUS_ORDER = ['Open', 'In Progress', 'Resolved'];

function Timeline({ status, t }) {
  const steps = [
    { key: 'Open',        label: t.requestDetail.open,       Icon: Circle },
    { key: 'In Progress', label: t.requestDetail.inProgress, Icon: Clock },
    { key: 'Resolved',    label: t.requestDetail.resolved,   Icon: CheckCircle },
  ];
  const currentIdx = STATUS_ORDER.indexOf(status);

  return (
    <div className="flex items-start gap-0">
      {steps.map((step, i) => {
        const done = i <= currentIdx;
        const active = i === currentIdx;
        const { Icon } = step;
        return (
          <div key={step.key} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                done
                  ? active
                    ? 'bg-primary-600 border-primary-600 text-white'
                    : 'bg-emerald-500 border-emerald-500 text-white'
                  : 'bg-white border-gray-200 text-gray-300'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className={`text-[10px] mt-1 font-medium text-center max-w-[64px] leading-tight ${
                done ? (active ? 'text-primary-600' : 'text-emerald-600') : 'text-gray-400'
              }`}>
                {step.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 mb-5 transition-all ${
                i < currentIdx ? 'bg-emerald-400' : 'bg-gray-200'
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function RequestDetailPage() {
  const { id } = useParams();
  const { lang, t, showToast } = useApp();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get(`/service-requests/${id}`)
      .then(res => setRequest(res.data))
      .catch(() => setError(t.errors.loadFailed))
      .finally(() => setLoading(false));
  }, [id]);

  const fmtDate = (dt) =>
    new Date(dt).toLocaleString(lang === 'ar' ? 'ar-AE' : 'en-AE', {
      day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });

  if (loading) return <PageLoader />;

  if (error || !request) {
    return (
      <div className="space-y-4">
        <Link to="/service-requests" className="text-sm text-primary-600 hover:underline">
          {t.requestDetail.back}
        </Link>
        <div className="flex items-center gap-2 p-4 bg-red-50 rounded-lg text-red-700">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm">{error || t.errors.loadFailed}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Back link */}
      <Link to="/service-requests" className="inline-flex items-center text-sm text-primary-600 hover:underline font-medium">
        {t.requestDetail.back}
      </Link>

      {/* Header */}
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center flex-shrink-0">
          <Headphones className="w-6 h-6 text-primary-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge status={request.status} label={t.status[request.status] || request.status} />
            <span className="text-xs text-gray-400 font-mono">#{request.id}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900">
            {translateCategory(request.category, lang)}
          </h1>
        </div>
      </div>

      {/* Status timeline */}
      <div className="card card-body">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">{t.requestDetail.timeline}</h2>
        <Timeline status={request.status} t={t} />
      </div>

      {/* Details */}
      <div className="card card-body space-y-4">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.requestDetail.description}</p>
          <p className="text-sm text-gray-800 leading-relaxed">{request.descriptionEn}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-gray-100 pt-4">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.requestDetail.submitted}</p>
            <p className="text-sm text-gray-800">{fmtDate(request.createdAt)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.requestDetail.lastUpdated}</p>
            <p className="text-sm text-gray-800">{fmtDate(request.updatedAt)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.requestDetail.category}</p>
            <p className="text-sm text-gray-800">{translateCategory(request.category, lang)}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{t.requestDetail.status}</p>
            <Badge status={request.status} label={t.status[request.status] || request.status} />
          </div>
        </div>
      </div>

      {/* Info note */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-700">
          {lang === 'ar'
            ? 'سيتواصل معك فريق خدمة العملاء لدينا خلال 24-48 ساعة عمل. في حالات الطوارئ، اتصل على 800-224-427.'
            : 'Our customer service team will contact you within 24-48 business hours. For emergencies, call 800-224-427 (800-ACG-GAS).'}
        </p>
      </div>
    </div>
  );
}
