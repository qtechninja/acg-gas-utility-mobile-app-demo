import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, CreditCard, Smartphone, AlertCircle, Receipt, ChevronRight, ChevronLeft } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';
import Badge from '../components/ui/Badge';
import { PageLoader } from '../components/ui/Loading';

function StepIndicator({ step, t }) {
  const steps = [t.payment.step1, t.payment.step2, t.payment.step3];
  return (
    <div className="flex items-center gap-0 mb-8">
      {steps.map((label, i) => (
        <div key={i} className="flex items-center flex-1">
          <div className="flex flex-col items-center">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
              i < step ? 'bg-primary-600 border-primary-600 text-white' :
              i === step ? 'bg-white border-primary-600 text-primary-600' :
              'bg-white border-gray-200 text-gray-400'
            }`}>
              {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-[10px] mt-1 font-medium whitespace-nowrap ${i === step ? 'text-primary-600' : 'text-gray-400'}`}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`flex-1 h-0.5 mx-2 mb-5 transition-all ${i < step ? 'bg-primary-600' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function PaymentPage() {
  const { user, lang, t, showToast } = useApp();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [bills, setBills] = useState([]);
  const [selectedBill, setSelectedBill] = useState(null);
  const [method, setMethod] = useState(null);
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [cardErrors, setCardErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    api.get(`/billing/statements?customerId=${user.id}&page=1&limit=20`)
      .then(res => {
        const unpaid = res.data.filter(s => s.status === 'Unpaid');
        setBills(unpaid);
      })
      .catch(() => setError(t.errors.loadFailed))
      .finally(() => setLoading(false));
  }, [user]);

  const validateCard = () => {
    const errs = {};
    if (!card.number.replace(/\s/g, '') || card.number.replace(/\s/g, '').length < 12) errs.number = t.errors.required;
    if (!card.expiry || !/^\d{2}\/\d{2}$/.test(card.expiry)) errs.expiry = t.errors.required;
    if (!card.cvv || card.cvv.length < 3) errs.cvv = t.errors.required;
    if (!card.name.trim()) errs.name = t.errors.required;
    setCardErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handlePay = async () => {
    if (method === 'Credit Card' || method === 'Debit Card') {
      if (!validateCard()) return;
    }
    setProcessing(true);
    setError('');
    try {
      await new Promise(r => setTimeout(r, 1500));
      const res = await api.post('/payments', {
        customerId: user.id,
        statementId: selectedBill?.id,
        amountAED: selectedBill?.amountAED,
        method,
      });
      setReceipt(res.data);
      setBills(prev => prev.filter(b => b.id !== selectedBill.id));
    } catch {
      setError(t.errors.paymentFailed);
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setStep(0);
    setSelectedBill(null);
    setMethod(null);
    setCard({ number: '', expiry: '', cvv: '', name: '' });
    setCardErrors({});
    setReceipt(null);
    setError('');
  };

  if (loading) return <PageLoader />;

  // Success screen
  if (receipt) {
    return (
      <div className="max-w-md mx-auto animate-fade-in">
        <div className="card card-body text-center">
          <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-9 h-9 text-emerald-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">{t.payment.successTitle}</h2>
          <p className="text-sm text-gray-500 mb-6">{t.payment.successSubtitle}</p>

          <div className="bg-gray-50 rounded-xl p-4 text-start space-y-3 mb-6">
            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-500">{t.payment.receiptLabel}</span>
              <span className="text-xs font-mono font-bold text-gray-900">{receipt.receiptNumber}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="text-xs text-gray-500">{t.payment.amountPaid}</span>
              <span className="text-sm font-bold text-gray-900">AED {receipt.amountAED?.toFixed(2)}</span>
            </div>
            {receipt.periodLabel && (
              <div className="flex items-center justify-between border-t border-gray-200 pt-3">
                <span className="text-xs text-gray-500">{t.payment.periodLabel}</span>
                <span className="text-xs text-gray-700">{receipt.periodLabel}</span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="text-xs text-gray-500">{lang === 'ar' ? 'طريقة الدفع' : 'Method'}</span>
              <span className="text-xs text-gray-700">{receipt.method}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            {bills.length > 0 && (
              <button onClick={reset} className="btn-primary w-full">
                {t.payment.payAnother}
              </button>
            )}
            <button onClick={() => navigate('/')} className="btn-secondary w-full">
              {t.payment.backHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-gray-900">{t.payment.title}</h1>

      <StepIndicator step={step} t={t} />

      {/* Step 0: Select bill */}
      {step === 0 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-800">{t.payment.selectBill}</h2>
          {bills.length === 0 ? (
            <div className="card card-body text-center py-12">
              <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
              <p className="text-sm font-medium text-gray-900">{t.payment.noBills}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {bills.map(bill => (
                <button
                  key={bill.id}
                  onClick={() => setSelectedBill(bill)}
                  className={`w-full text-start card card-body flex items-center justify-between transition-all duration-150 ${
                    selectedBill?.id === bill.id
                      ? 'border-primary-500 ring-2 ring-primary-200'
                      : 'hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{bill.periodLabel}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {lang === 'ar' ? 'مستحق في' : 'Due'} {new Date(bill.dueDate).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="text-base font-bold text-gray-900">AED {bill.amountAED.toFixed(2)}</p>
                    <Badge status={bill.status} label={t.status[bill.status] || bill.status} />
                  </div>
                </button>
              ))}
            </div>
          )}

          {bills.length > 0 && (
            <button
              onClick={() => { if (selectedBill) setStep(1); }}
              disabled={!selectedBill}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {t.payment.continue} <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Step 1: Payment method */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-800">{t.payment.method}</h2>

          {/* Selected bill summary */}
          <div className="bg-primary-50 border border-primary-200 rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-primary-600 font-medium">{t.payment.selectedBill}</p>
              <p className="text-sm font-bold text-primary-900">{selectedBill.periodLabel}</p>
            </div>
            <p className="text-lg font-bold text-primary-900">AED {selectedBill.amountAED.toFixed(2)}</p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {/* Apple Pay */}
            <button
              onClick={() => setMethod('Apple Pay')}
              className={`w-full card card-body flex items-center gap-4 text-start transition-all ${
                method === 'Apple Pay' ? 'border-primary-500 ring-2 ring-primary-200' : 'hover:border-gray-300'
              }`}
            >
              <div className="w-10 h-10 bg-black rounded-xl flex items-center justify-center flex-shrink-0">
                <Smartphone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{t.payment.applePay}</p>
                <p className="text-xs text-gray-500">{t.payment.applePayDesc}</p>
              </div>
              {method === 'Apple Pay' && <CheckCircle className="w-5 h-5 text-primary-600 ms-auto flex-shrink-0" />}
            </button>

            {/* Credit Card */}
            <button
              onClick={() => setMethod('Credit Card')}
              className={`w-full card card-body flex items-center gap-4 text-start transition-all ${
                method === 'Credit Card' ? 'border-primary-500 ring-2 ring-primary-200' : 'hover:border-gray-300'
              }`}
            >
              <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center flex-shrink-0">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{t.payment.card}</p>
                <p className="text-xs text-gray-500">{t.payment.cardDesc}</p>
              </div>
              {method === 'Credit Card' && <CheckCircle className="w-5 h-5 text-primary-600 ms-auto flex-shrink-0" />}
            </button>
          </div>

          <div className="flex gap-2">
            <button onClick={() => setStep(0)} className="btn-secondary flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" /> {t.payment.back}
            </button>
            <button
              onClick={() => { if (method) setStep(2); }}
              disabled={!method}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {t.payment.continue} <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Confirm & Pay */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-base font-semibold text-gray-800">{t.payment.step3}</h2>

          {/* Summary */}
          <div className="card card-body space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">{t.payment.periodLabel}</span>
              <span className="text-sm font-medium text-gray-900">{selectedBill.periodLabel}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
              <span className="text-sm text-gray-600">{lang === 'ar' ? 'طريقة الدفع' : 'Method'}</span>
              <span className="text-sm font-medium text-gray-900">{method}</span>
            </div>
            <div className="flex items-center justify-between border-t border-gray-100 pt-3">
              <span className="text-sm font-bold text-gray-900">{t.payment.totalDue}</span>
              <span className="text-xl font-bold text-primary-600">AED {selectedBill.amountAED.toFixed(2)}</span>
            </div>
          </div>

          {/* Card form */}
          {method === 'Credit Card' && (
            <div className="card card-body space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.payment.cardNumber}</label>
                <input
                  type="text"
                  value={card.number}
                  onChange={e => setCard(p => ({ ...p, number: formatCardNumber(e.target.value) }))}
                  placeholder={t.payment.cardNumberPlaceholder}
                  className={`input-field font-mono ${cardErrors.number ? 'border-red-400 ring-red-200' : ''}`}
                  maxLength={19}
                />
                {cardErrors.number && <p className="text-xs text-red-600 mt-1">{cardErrors.number}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.payment.expiry}</label>
                  <input
                    type="text"
                    value={card.expiry}
                    onChange={e => setCard(p => ({ ...p, expiry: formatExpiry(e.target.value) }))}
                    placeholder={t.payment.expiryPlaceholder}
                    className={`input-field font-mono ${cardErrors.expiry ? 'border-red-400' : ''}`}
                    maxLength={5}
                  />
                  {cardErrors.expiry && <p className="text-xs text-red-600 mt-1">{cardErrors.expiry}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.payment.cvv}</label>
                  <input
                    type="password"
                    value={card.cvv}
                    onChange={e => setCard(p => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                    placeholder={t.payment.cvvPlaceholder}
                    className={`input-field font-mono ${cardErrors.cvv ? 'border-red-400' : ''}`}
                    maxLength={4}
                  />
                  {cardErrors.cvv && <p className="text-xs text-red-600 mt-1">{cardErrors.cvv}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">{t.payment.cardName}</label>
                <input
                  type="text"
                  value={card.name}
                  onChange={e => setCard(p => ({ ...p, name: e.target.value }))}
                  placeholder={t.payment.cardNamePlaceholder}
                  className={`input-field ${cardErrors.name ? 'border-red-400' : ''}`}
                />
                {cardErrors.name && <p className="text-xs text-red-600 mt-1">{cardErrors.name}</p>}
              </div>
            </div>
          )}

          {/* Apple Pay mock */}
          {method === 'Apple Pay' && (
            <div className="card card-body flex flex-col items-center gap-3 py-8">
              <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center">
                <Smartphone className="w-7 h-7 text-white" />
              </div>
              <p className="text-sm font-medium text-gray-900">{lang === 'ar' ? 'استخدم Face ID أو Touch ID للدفع' : 'Use Face ID or Touch ID to pay'}</p>
              <p className="text-xs text-gray-400">{lang === 'ar' ? 'ضع إصبعك على زر الصفحة الرئيسية' : 'Place your finger on the Home button'}</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <div className="flex gap-2">
            <button onClick={() => setStep(1)} disabled={processing} className="btn-secondary flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" /> {t.payment.back}
            </button>
            <button
              onClick={handlePay}
              disabled={processing}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {processing ? (
                <><svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>{t.payment.processing}</>
              ) : (
                <><Receipt className="w-4 h-4" />{t.payment.pay} AED {selectedBill?.amountAED?.toFixed(2)}</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
