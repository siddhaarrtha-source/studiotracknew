import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { UserRole } from '../../types';
import { 
  Film, 
  Lock, 
  Mail, 
  User, 
  ShieldCheck, 
  UserCheck, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Sparkles,
  Loader2,
  ArrowLeft
} from 'lucide-react';

interface AuthViewProps {
  initialMode?: 'login' | 'register' | 'forgot';
  initialAuthMethod?: 'email';
  onBackToLanding?: () => void;
}

export const AuthView: React.FC<AuthViewProps> = ({
  initialMode = 'login',
  onBackToLanding
}) => {
  const { 
    loginWithEmail, 
    registerWithEmail, 
    loginWithGoogle, 
    resetPassword 
  } = useAuth();
  const { showToast } = useApp();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  
  // Email Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<UserRole>('Studio Manager');

  // Loading & error states
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [resetSent, setResetSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        if (!email.trim() || !password) {
          setErrorMessage('Please enter both email address and password.');
          setSubmitting(false);
          return;
        }
        await loginWithEmail(email, password);
        showToast('Welcome Back', 'Successfully logged in to StudioTrack Hub.');
      } else if (mode === 'register') {
        if (!displayName.trim()) {
          setErrorMessage('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        if (!email.trim() || !password) {
          setErrorMessage('Please enter email address and password.');
          setSubmitting(false);
          return;
        }
        await registerWithEmail(email, password, displayName, role);
        showToast('10-Day Free Trial Activated', `Welcome to StudioTrack! Registered as ${role}.`);
      } else if (mode === 'forgot') {
        if (!email.trim()) {
          setErrorMessage('Please enter your email address.');
          setSubmitting(false);
          return;
        }
        await resetPassword(email);
        setResetSent(true);
        showToast('Reset Email Sent', 'Check your inbox for password reset instructions.');
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let msg = err?.message || 'Authentication failed. Please check your credentials.';
      if (err?.code === 'auth/user-not-found' || err?.code === 'auth/wrong-password' || err?.code === 'auth/invalid-credential') {
        msg = 'Invalid email or password. Please check your details or register a new account.';
      } else if (err?.code === 'auth/email-already-in-use') {
        msg = 'An account with this email address already exists. Try signing in directly.';
      } else if (err?.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters long.';
      }
      setErrorMessage(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      showToast('Google Sign-In Successful', 'Welcome to StudioTrack.');
    } catch (err: any) {
      console.error("Google Auth Error:", err);
      setErrorMessage(err?.message || 'Failed to authenticate with Google.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickDemo = async (demoRole: UserRole) => {
    setErrorMessage('');
    setSubmitting(true);
    const demoEmail = demoRole === 'Studio Manager' ? 'manager@studiotrack.io' : 'crew@studiotrack.io';
    const demoPass = 'StudioTrack2026!';
    const demoName = demoRole === 'Studio Manager' ? 'Studio Manager' : 'Crew Member';

    try {
      await loginWithEmail(demoEmail, demoPass);
      showToast('Demo Access Granted', `Logged in as ${demoRole}.`);
    } catch (err) {
      try {
        await registerWithEmail(demoEmail, demoPass, demoName, demoRole);
        showToast('Demo Account Activated', `Logged in as ${demoRole}.`);
      } catch (regErr: any) {
        setErrorMessage(regErr?.message || 'Failed to initialize demo account.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 font-sans selection:bg-blue-100 relative">
      
      {/* Top Header Back Link */}
      {onBackToLanding && (
        <div className="w-full max-w-md mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Landing Page</span>
          </button>

          <span className="text-[11px] font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
            10-Day Free Trial
          </span>
        </div>
      )}

      <div className="w-full max-w-md space-y-5">
        
        {/* Brand Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#2563EB] text-white shadow-lg shadow-blue-500/20 mb-1">
            <Film className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">StudioTrack</h1>
          <p className="text-xs text-gray-500 font-medium">Global Studio Equipment Management System</p>
          
          {/* Subscription Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-extrabold rounded-full mt-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>₹999/- Month Subscription • 10 Days Free Trial</span>
          </div>
        </div>

        {/* Auth Card */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/80 shadow-xl shadow-gray-200/50 space-y-5">
          
          {/* Dual Auth Mode Segmented Tabs: Sign In vs Sign Up */}
          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 p-1 bg-gray-100 rounded-2xl border border-gray-200">
              <button
                type="button"
                onClick={() => { setMode('login'); setErrorMessage(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Sign In (Log In)
              </button>
              <button
                type="button"
                onClick={() => { setMode('register'); setErrorMessage(''); }}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  mode === 'register'
                    ? 'bg-white text-[#2563EB] shadow-xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Sign Up (Free Trial)
              </button>
            </div>
          )}

          {/* Card Subheader */}
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-sm font-bold text-gray-900">
              {mode === 'login' && 'Sign In to Your Account'}
              {mode === 'register' && 'Create Account & Start 10-Day Trial'}
              {mode === 'forgot' && 'Reset Email Password'}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5">
              {mode === 'register' && 'Includes 10 days full access to all features for ₹999/month.'}
              {mode === 'login' && 'Enter your registered email ID and password to sign in.'}
              {mode === 'forgot' && 'Enter your registered email address for password recovery.'}
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs text-rose-700 font-medium animate-fadeIn">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Forgot Password Confirmation */}
          {mode === 'forgot' && resetSent ? (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <div>
                <h3 className="font-bold text-gray-900 text-xs">Recovery Email Sent</h3>
                <p className="text-[11px] text-gray-600 mt-1">We've dispatched password reset instructions to <span className="font-bold">{email}</span>.</p>
              </div>
              <button
                type="button"
                onClick={() => { setMode('login'); setResetSent(false); }}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Return to Sign In
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Registration Full Name */}
              {mode === 'register' && (
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition-all outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Email & Password Inputs */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      placeholder="name@studiotrack.io"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition-all outline-none"
                    />
                  </div>
                </div>

                {mode !== 'forgot' && (
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-bold text-gray-700">Password</label>
                      {mode === 'login' && (
                        <button
                          type="button"
                          onClick={() => { setMode('forgot'); setErrorMessage(''); }}
                          className="text-[11px] font-semibold text-[#2563EB] hover:underline cursor-pointer"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition-all outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Role Selection on Register */}
              {mode === 'register' && (
                <div className="space-y-2 pt-1">
                  <label className="block text-xs font-bold text-gray-700">Select Studio Role</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('Studio Manager')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        role === 'Studio Manager'
                          ? 'border-[#2563EB] bg-blue-50/60 ring-2 ring-blue-500/20'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <ShieldCheck className={`w-4 h-4 mb-1.5 ${role === 'Studio Manager' ? 'text-[#2563EB]' : 'text-gray-400'}`} />
                      <div className="font-bold text-xs text-gray-900">Studio Manager</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">Admin & inventory supervisor</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRole('Employee')}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        role === 'Employee'
                          ? 'border-[#2563EB] bg-blue-50/60 ring-2 ring-blue-500/20'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <UserCheck className={`w-4 h-4 mb-1.5 ${role === 'Employee' ? 'text-[#2563EB]' : 'text-gray-400'}`} />
                      <div className="font-bold text-xs text-gray-900">Employee</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">Cinematographer & crew ops</div>
                    </button>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === 'login' && 'Sign In'}
                      {mode === 'register' && 'Activate Free Trial'}
                      {mode === 'forgot' && 'Send Recovery Email'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Divider */}
          {mode !== 'forgot' && (
            <div className="relative my-3 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-100"></div>
              </div>
              <span className="relative px-3 bg-white text-[10px] font-semibold text-gray-400 uppercase tracking-wider">
                Or Continue With
              </span>
            </div>
          )}

          {/* Google Sign-In */}
          {mode !== 'forgot' && (
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={submitting}
              className="w-full py-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer shadow-2xs"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 6.01-1.08 8.01-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.13 1.16-3.17 0-5.87-2.14-6.83-5.02H1.18v3.15C3.15 21.23 7.27 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.17 14.18c-.24-.72-.38-1.49-.38-2.18s.14-1.46.38-2.18V6.67H1.18C.43 8.16 0 9.92 0 12s.43 3.84 1.18 5.33l3.99-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.18 0 12 0 7.27 0 3.15 2.77 1.18 6.67l3.99 3.15c.96-2.88 3.66-5.02 6.83-5.02z"
                />
              </svg>
              <span>Sign in with Google</span>
            </button>
          )}

          {/* Quick Instant Demo Credentials Footer */}
          <div className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-2 text-center">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-gray-700">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Instant One-Click Demo Access</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickDemo('Studio Manager')}
                className="py-1.5 px-2 bg-blue-100/70 hover:bg-blue-100 text-[#2563EB] rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
              >
                Demo as Manager
              </button>
              <button
                type="button"
                onClick={() => handleQuickDemo('Employee')}
                className="py-1.5 px-2 bg-gray-200/70 hover:bg-gray-200 text-gray-800 rounded-lg text-[10px] font-bold transition-colors cursor-pointer"
              >
                Demo as Employee
              </button>
            </div>
          </div>

          {/* Toggle Login / Register mode */}
          <div className="text-center pt-1">
            {mode === 'login' && (
              <p className="text-xs text-gray-500">
                New to StudioTrack?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('register'); setErrorMessage(''); }}
                  className="font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Start 10-Day Free Trial
                </button>
              </p>
            )}
            {(mode === 'register' || mode === 'forgot') && (
              <p className="text-xs text-gray-500">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => { setMode('login'); setErrorMessage(''); }}
                  className="font-bold text-[#2563EB] hover:underline cursor-pointer"
                >
                  Sign In
                </button>
              </p>
            )}
          </div>

        </div>

        <div className="text-center text-[10px] text-gray-400 font-medium">
          Protected by Firebase Authentication & Cloud Firestore Security Rules
        </div>

      </div>
    </div>
  );
};
