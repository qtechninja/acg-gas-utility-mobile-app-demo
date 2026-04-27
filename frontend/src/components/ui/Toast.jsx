import { useEffect } from 'react';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function Toast() {
  const { toast, hideToast } = useApp();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(hideToast, 4000);
    return () => clearTimeout(timer);
  }, [toast, hideToast]);

  if (!toast) return null;

  const styles = {
    success: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', Icon: CheckCircle, iconColor: 'text-emerald-500' },
    error:   { bg: 'bg-red-50 border-red-200',         text: 'text-red-800',     Icon: XCircle,     iconColor: 'text-red-500' },
    warning: { bg: 'bg-amber-50 border-amber-200',     text: 'text-amber-800',   Icon: AlertCircle, iconColor: 'text-amber-500' },
  };

  const { bg, text, Icon, iconColor } = styles[toast.type] || styles.success;

  return (
    <div className="fixed bottom-6 end-6 z-50 animate-slide-in">
      <div className={`flex items-start gap-3 px-4 py-3 rounded-xl border shadow-lg max-w-sm ${bg}`}>
        <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${iconColor}`} />
        <p className={`text-sm font-medium flex-1 ${text}`}>{toast.message}</p>
        <button onClick={hideToast} className={`flex-shrink-0 ${text} opacity-60 hover:opacity-100 transition-opacity`}>
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
