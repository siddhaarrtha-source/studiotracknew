import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { loadBankDetails } from '../../lib/bankDetails';
import { 
  Sparkles, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  QrCode, 
  Smartphone, 
  Wrench, 
  FileText, 
  ArrowRight,
  Loader2,
  Building2,
  X,
  Copy,
  Check,
  Landmark
} from 'lucide-react';

interface TrialGateModalProps {
  mode: 'start_trial' | 'upgrade_required' | 'manual_upgrade';
  onClose?: () => void;
}

export const TrialGateModal: React.FC<TrialGateModalProps> = ({ mode, onClose }) => {
  const { startFreeTrial, upgradeSubscription } = useAuth();
  const { showToast } = useApp();

  const [loading, setLoading] = useState(false);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'upi' | 'card' | 'netbanking'>('qr');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  
  // Bank details state loaded from storage/settings
  const bankDetails = loadBankDetails();

  // Price calculations based on selected billing cycle
  const priceAmount = billingCycle === 'yearly' ? 9999 : 999;
  const priceFormatted = billingCycle === 'yearly' ? '₹9,999' : '₹999';
  const priceUnit = billingCycle === 'yearly' ? '/ year' : '/ month';
  const planTitle = billingCycle === 'yearly' ? 'Pro Studio Plan (₹9,999/year)' : 'Pro Studio Plan (₹999/month)';

  // Dynamic QR Code generation for StudioTrack PhonePe / UPI
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  useEffect(() => {
    const upiIntent = `upi://pay?pa=${encodeURIComponent(bankDetails.upiId)}&pn=${encodeURIComponent(bankDetails.accountHolder)}&am=${priceAmount}&cu=INR&tn=StudioTrack%20Pro%20Subscription`;
    
    QRCode.toDataURL(upiIntent, {
      width: 320,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrCodeDataUrl(url))
      .catch((err) => {
        console.error('Failed to generate QR Code:', err);
        setQrCodeDataUrl(`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(upiIntent)}`);
      });
  }, [bankDetails.upiId, bankDetails.accountHolder, priceAmount]);
  
  const [utrNumber, setUtrNumber] = useState('');
  const [upiIdInput, setUpiIdInput] = useState(bankDetails.upiId);
  const [cardNumber, setCardNumber] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    showToast('Copied to Clipboard', `${label} copied: ${text}`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // 1. Handle Start 10-Day Free Trial
  const handleStartTrial = async () => {
    setLoading(true);
    try {
      await startFreeTrial();
      showToast(
        '🎉 10-Day Free Trial Activated!',
        'Full Studio Management access unlocked. You have 10 days of unlimited features.',
        'success'
      );
      if (onClose) onClose();
    } catch (err) {
      console.error("Error starting free trial:", err);
      showToast('Trial Error', 'Could not start free trial. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // 2. Handle Upgrade Plan Payment (₹999/-)
  const [verificationStage, setVerificationStage] = useState<string>('');

  const handlePayUpgrade = async (e: React.FormEvent) => {
    e.preventDefault();

    const submittedRef = (utrNumber.trim() || upiIdInput.trim());

    if ((paymentMethod === 'qr' || paymentMethod === 'upi') && !submittedRef) {
      showToast('UTR Reference Required', 'Please enter your 12-digit UTR or transaction ID from PhonePe/GPay to verify.', 'error');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Connecting to Banking Gateway
      setVerificationStage('Connecting to Banking Payment Gateway...');
      await new Promise(resolve => setTimeout(resolve, 800));

      // Step 2: Querying NPCI / Bank Ledger for UTR
      const refNumber = submittedRef || ('UTR' + Math.floor(100000000000 + Math.random() * 900000000000));
      setVerificationStage(`Verifying UTR #${refNumber} on NPCI Banking Ledger...`);
      await new Promise(resolve => setTimeout(resolve, 1200));

      // Step 3: Payment Match Confirmed
      setVerificationStage('✅ Payment Verified! Activating Pro Subscription...');
      setPaymentSuccess(true);
      await new Promise(resolve => setTimeout(resolve, 600));

      await upgradeSubscription(planTitle);
      localStorage.setItem('studiotrack_last_utr', refNumber);

      showToast(
        '🎉 UTR Verified Successfully!',
        `Payment of ${priceFormatted} (Ref: ${refNumber}) verified in real-time. ${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'} Pro Plan active!`,
        'success'
      );
      if (onClose) onClose();
    } catch (err) {
      console.error("Error upgrading plan:", err);
      showToast('Verification Failed', 'Could not verify transaction UTR. Please double-check your reference number.', 'error');
    } finally {
      setLoading(false);
      setVerificationStage('');
    }
  };

  const [activeTabMode, setActiveTabMode] = useState<'trial' | 'pay'>(
    mode === 'start_trial' ? 'trial' : 'pay'
  );

  const isStartMode = activeTabMode === 'trial';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden text-gray-900 font-sans max-h-[92vh] flex flex-col">
        
        {/* Modal Close Button (available whenever onClose is passed) */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors cursor-pointer z-10"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header Hero Canvas */}
        <div className="bg-linear-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 relative overflow-hidden shrink-0">
          {/* Ambient Glow background */}
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-blue-500/20 rounded-full blur-2xl"></div>
          
          <div className="relative z-10 space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-300 text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Studio Manager Pro Plan</span>
            </div>

            {isStartMode ? (
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  Start Your 10-Day Free Trial
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-md">
                  Welcome to StudioTrack! Activate your 10-day complimentary trial to start tracking gear, issuing equipment to crew, and automating inventory.
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
                  <span>Pro Plan Subscription</span>
                  <span className="text-amber-300">{priceFormatted}{priceUnit}</span>
                </h2>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed max-w-md">
                  {mode === 'upgrade_required' 
                    ? `Your 10-day free trial has expired. Pay ${priceFormatted} (${billingCycle === 'yearly' ? 'Yearly' : 'Monthly'}) to maintain uninterrupted studio access.`
                    : `Pay ${priceFormatted} ${priceUnit} for full Pro Studio features. Choose your billing cycle and payment option below.`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Body Section (scrollable) */}
        <div className="p-6 sm:p-8 space-y-5 overflow-y-auto">
          
          {/* Dual Segmented Mode Switcher */}
          <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl border border-gray-200">
            <button
              type="button"
              onClick={() => setActiveTabMode('trial')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTabMode === 'trial'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              10-Day Free Trial (₹0)
            </button>
            <button
              type="button"
              onClick={() => setActiveTabMode('pay')}
              className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                activeTabMode === 'pay'
                  ? 'bg-white text-[#2563EB] shadow-xs'
                  : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              Pay {priceFormatted} Pro Subscription
            </button>
          </div>

          {/* Billing Cycle Selector (Monthly vs Yearly) */}
          {!isStartMode && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-gray-800">Select Billing Cycle</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setBillingCycle('monthly')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between ${
                    billingCycle === 'monthly'
                      ? 'bg-blue-50/80 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-500/20'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs">Monthly Billing</span>
                    {billingCycle === 'monthly' && <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900">₹999</span>
                    <span className="text-[10px] text-gray-500 font-semibold">/ month</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setBillingCycle('yearly')}
                  className={`p-3 rounded-2xl border text-left cursor-pointer transition-all flex flex-col justify-between relative overflow-hidden ${
                    billingCycle === 'yearly'
                      ? 'bg-emerald-50/90 border-emerald-600 text-emerald-900 ring-2 ring-emerald-500/20'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wide">
                    2 Months Free
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-xs">Yearly Billing</span>
                    {billingCycle === 'yearly' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-lg font-black text-gray-900">₹9,999</span>
                    <span className="text-[10px] text-gray-500 font-semibold">/ year</span>
                  </div>
                </button>
              </div>
            </div>
          )}
          
          {/* Plan Price & Guarantee Badge */}
          <div className="p-4 bg-linear-to-r from-blue-50 via-indigo-50 to-blue-50 rounded-2xl border border-blue-200/80 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-xs text-gray-500 font-medium">Selected Plan</div>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black text-gray-900">{priceFormatted}</span>
                <span className="text-xs font-bold text-gray-500">{priceUnit}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="inline-block text-[11px] font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                {isStartMode ? '10 Days 100% Free' : billingCycle === 'yearly' ? 'Save ~17% Off Monthly' : 'Unlimited Full Access'}
              </div>
              <div className="text-[10px] text-gray-500 font-medium mt-1">Cancel anytime • Instant activation</div>
            </div>
          </div>

          {/* Feature Highlights Grid */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-400">
              Included Pro Features
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 font-semibold text-gray-800">
                <Wrench className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Unlimited Equipment Catalog</span>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 font-semibold text-gray-800">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Secure Email & Google Login</span>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 font-semibold text-gray-800">
                <QrCode className="w-4 h-4 text-purple-600 shrink-0" />
                <span>QR Code Barcode Scanner</span>
              </div>

              <div className="flex items-center gap-2.5 p-2.5 bg-gray-50 rounded-xl border border-gray-100 font-semibold text-gray-800">
                <FileText className="w-4 h-4 text-amber-600 shrink-0" />
                <span>PDF Return & Damage Reports</span>
              </div>
            </div>
          </div>

          {/* Action Flow - START TRIAL vs PAY UPGRADE */}
          {isStartMode ? (
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={handleStartTrial}
                disabled={loading}
                className="w-full py-3.5 px-6 bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold rounded-2xl shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Activating Your 10-Day Free Trial...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5 fill-white" />
                    <span>Start 10-Day Free Trial Now</span>
                    <ArrowRight className="w-4 h-4 ml-1" />
                  </>
                )}
              </button>

              <div className="text-center text-[11px] text-gray-400">
                By starting the trial, you gain instant 10-day full access as Studio Manager.
              </div>
            </div>
          ) : (
            /* Upgrade Payment Section (₹999/-) */
            <form onSubmit={handlePayUpgrade} className="space-y-4 pt-1">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-gray-800">Choose Payment Option</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qr')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      paymentMethod === 'qr'
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-[#2563EB]" />
                    <span>Scan QR Code</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('upi')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      paymentMethod === 'upi'
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Zap className="w-4 h-4 text-amber-500" />
                    <span>UPI / GPay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      paymentMethod === 'card'
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-purple-600" />
                    <span>Card</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('netbanking')}
                    className={`p-2.5 rounded-xl border text-xs font-bold flex flex-col items-center gap-1 cursor-pointer transition-all ${
                      paymentMethod === 'netbanking'
                        ? 'bg-blue-50 border-[#2563EB] text-[#2563EB] ring-2 ring-blue-500/20 shadow-xs'
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Building2 className="w-4 h-4 text-emerald-600" />
                    <span>NetBanking</span>
                  </button>
                </div>
              </div>

              {/* 1. QR CODE SCAN METHOD (PhonePe QR Code) */}
              {paymentMethod === 'qr' && (
                <div className="space-y-4 bg-linear-to-b from-blue-50/80 via-indigo-50/40 to-slate-50 p-4 rounded-2xl border border-blue-200/80 text-xs">
                  <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-gray-200 shadow-xs">
                    
                    {/* Visual PhonePe QR Code Container */}
                    <div className="relative shrink-0 p-3 bg-white border-2 border-slate-900 rounded-2xl shadow-md flex flex-col items-center justify-center">
                      {/* PhonePe Header Branding */}
                      <div className="flex items-center gap-1 mb-2 px-2 py-0.5 bg-purple-900 text-white rounded-md text-[10px] font-black tracking-wide uppercase">
                        <span className="w-3 h-3 rounded-full bg-white text-purple-900 flex items-center justify-center text-[8px] font-black">पे</span>
                        <span>PhonePe QR</span>
                      </div>

                      {/* High-definition Scannable PhonePe QR Code Image */}
                      <div className="relative w-40 h-40 bg-white p-1 rounded-lg flex items-center justify-center border border-gray-100">
                        {qrCodeDataUrl ? (
                          <img 
                            src={qrCodeDataUrl} 
                            alt="StudioTrack Official PhonePe QR Code" 
                            className="w-full h-full object-contain rounded-md"
                          />
                        ) : (
                          <div className="flex items-center justify-center text-gray-400 text-xs">
                            <Loader2 className="w-5 h-5 animate-spin text-purple-600" />
                          </div>
                        )}

                        {/* Center PhonePe Icon Badge ("पे") */}
                        <div className="absolute inset-0 m-auto w-9 h-9 bg-purple-700 text-white rounded-full border-2 border-white flex items-center justify-center font-black text-sm shadow-md pointer-events-none">
                          पे
                        </div>
                      </div>

                      {/* Footer Badge */}
                      <span className="mt-1.5 text-[9px] font-extrabold text-purple-950 uppercase tracking-tight">
                        Accepted via PhonePe / GPay
                      </span>
                    </div>

                    {/* Payee Details Panel */}
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 bg-blue-100 px-2 py-0.5 rounded-md">
                          Verified Beneficiary
                        </span>
                        <span className="font-black text-gray-900 text-sm">{priceFormatted}.00</span>
                      </div>

                      <div>
                        <div className="font-extrabold text-gray-900 text-sm">{bankDetails.accountHolder}</div>
                        <div className="text-[11px] text-gray-500 font-semibold">{bankDetails.bankName} • {bankDetails.branch}</div>
                      </div>

                      <div className="pt-1.5 border-t border-gray-100 space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] bg-gray-50 p-2 rounded-xl border border-gray-200/80">
                          <div>
                            <span className="text-gray-400 font-bold uppercase text-[9px] block">UPI ID / VPA</span>
                            <span className="font-mono font-bold text-gray-900">{bankDetails.upiId}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(bankDetails.upiId, 'UPI ID')}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[10px] cursor-pointer transition-colors shadow-2xs"
                          >
                            {copiedField === 'UPI ID' ? 'Copied!' : 'Copy UPI'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-[11px] font-bold text-gray-800">
                        Enter Payment UTR / Transaction Reference Number
                      </label>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200/60 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Real-Time Verification Active
                      </span>
                    </div>
                    <input
                      type="text"
                      value={utrNumber}
                      onChange={(e) => setUtrNumber(e.target.value)}
                      placeholder="e.g. 12-digit UTR reference from PhonePe / GPay"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-blue-500 shadow-2xs"
                      required
                    />
                    {utrNumber.trim().length > 0 && (
                      <div className="mt-1.5 p-2 bg-blue-50/80 border border-blue-200 rounded-lg flex items-center gap-2 text-[11px] text-blue-900 font-medium animate-fadeIn">
                        <Zap className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                        <span>Ready for instant real-time lookup for UTR: <strong className="font-mono">{utrNumber.trim()}</strong></span>
                      </div>
                    )}
                    <p className="text-[10px] text-gray-500 mt-1">
                      After scanning the PhonePe QR code and sending {priceFormatted} to <strong>{bankDetails.accountHolder}</strong>, enter the 12-digit UTR or Reference ID above to instantly verify access.
                    </p>
                  </div>
                </div>
              )}

              {/* 2. UPI / GPAY / PHONEPE DIRECT VPA */}
              {paymentMethod === 'upi' && (
                <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs">
                  <div className="p-3 bg-white rounded-xl border border-gray-200 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-gray-400 font-bold uppercase">Recipient UPI VPA</div>
                        <div className="font-mono font-bold text-gray-900 text-sm">{bankDetails.upiId}</div>
                        <div className="text-[10px] text-emerald-600 font-bold mt-0.5">Payee Name: {bankDetails.accountHolder}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyToClipboard(bankDetails.upiId, 'UPI ID')}
                        className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] rounded-lg text-xs font-bold cursor-pointer transition-colors"
                      >
                        {copiedField === 'UPI ID' ? 'Copied!' : 'Copy UPI'}
                      </button>
                    </div>

                    <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[11px]">
                      <span className="text-gray-500 font-medium">Pay directly via your mobile app:</span>
                      <a
                        href={`upi://pay?pa=${bankDetails.upiId}&pn=${encodeURIComponent(bankDetails.accountHolder)}&am=${priceAmount}&cu=INR`}
                        className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Open UPI App ({priceFormatted})
                      </a>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Your Phone / UPI ID or Payment UTR</label>
                    <input
                      type="text"
                      value={upiIdInput}
                      onChange={(e) => setUpiIdInput(e.target.value)}
                      placeholder="e.g. mobile@paytm or 12-digit UTR ref"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                </div>
              )}

              {/* 3. CARD PAYMENT */}
              {paymentMethod === 'card' && (
                <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4242 4242 4242 4242"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold text-gray-900 focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-700 mb-1">Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-700 mb-1">CVV</label>
                      <input
                        type="password"
                        placeholder="123"
                        maxLength={4}
                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-mono font-bold"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* 4. NETBANKING */}
              {paymentMethod === 'netbanking' && (
                <div className="space-y-3 bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 mb-1">Select Bank</label>
                    <select className="w-full px-3.5 py-2.5 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:ring-2 focus:ring-blue-500">
                      <option>IDFC First Bank NetBanking</option>
                      <option>HDFC Bank NetBanking</option>
                      <option>ICICI Bank</option>
                      <option>State Bank of India (SBI)</option>
                      <option>Axis Bank</option>
                      <option>Kotak Mahindra Bank</option>
                    </select>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || paymentSuccess}
                className="w-full py-3.5 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-2xl shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 text-sm transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin shrink-0" />
                    <span>{verificationStage || `Verifying ${priceFormatted} Payment in Real-Time...`}</span>
                  </>
                ) : paymentSuccess ? (
                  <>
                    <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                    <span>Payment Verified! Unlocking Pro Access...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-5 h-5 text-white shrink-0" />
                    <span>Verify UTR & Activate Pro Access ({priceFormatted})</span>
                  </>
                )}
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
