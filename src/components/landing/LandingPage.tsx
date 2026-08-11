import React, { useState } from 'react';
import { 
  Film, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Smartphone, 
  Mail, 
  ShieldCheck, 
  QrCode, 
  Wrench, 
  Clock, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Users, 
  PackageCheck, 
  Zap, 
  Star,
  Check,
  CreditCard,
  DollarSign,
  Calendar,
  MessageSquare
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

interface LandingPageProps {
  onStartTrial: () => void;
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onEnterDemo: () => void;
  onOpenContact?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ 
  onStartTrial, 
  onOpenAuth, 
  onEnterDemo,
  onOpenContact
}) => {
  const { user, userProfile } = useAuth();
  const { setCurrentTab, equipmentList } = useApp();

  // FAQ Accordion State
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Billing cycle state for landing pricing section (monthly vs yearly)
  const [landingBillingCycle, setLandingBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  // Category filter state for interactive gear preview
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const faqs = [
    {
      q: "How does the 10-Day Free Trial work?",
      a: "You get full, unrestricted access to all StudioTrack features for 10 full days—including unlimited equipment tracking, QR code tag generation, secure email auth, and multi-user crew management. No credit card is required to begin."
    },
    {
      q: "What are the subscription plans available after the trial?",
      a: "After your 10-day free trial ends, you can choose between Monthly (₹999/month) or Yearly (₹9,999/year — Save ~17% / 2 Months Free). Both plans cover your entire studio team, unlimited inventory items, real-time Firestore sync, and 24/7 priority support."
    },
    {
      q: "How do crew members and managers log in?",
      a: "StudioTrack supports secure Email ID & Password authentication as well as one-click Google Sign-In. You can easily register and log in on any desktop, tablet, or mobile device."
    },
    {
      q: "Can I assign different roles like Studio Manager and Employee?",
      a: "Absolutely. Studio Managers have full admin privileges to approve requests, add new inventory, and manage repair reports. Employees (cinematographers, audio tech, lighting crew) can request gear loans and track their checked-out items."
    },
    {
      q: "Is there any setup or installation required?",
      a: "None at all. StudioTrack is 100% cloud-based and runs in your browser on desktop, tablet, or mobile devices. You can start managing equipment in under 2 minutes."
    }
  ];

  const categories = ['All', 'Camera & Lenses', 'Lighting & Grip', 'Audio Gear'];

  const previewItems = [
    {
      name: 'ARRI Alexa Mini LF Kit',
      tag: 'ST-CAM-001',
      category: 'Camera & Lenses',
      value: '₹38,00,000',
      status: 'available',
      location: 'Studio A - Shelf 1',
      image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Aputure 600d Pro LED Light',
      tag: 'ST-LGT-012',
      category: 'Lighting & Grip',
      value: '₹1,85,000',
      status: 'assigned',
      location: 'Stage B - Location Shoot',
      image: 'https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Sound Devices 888 Recorder',
      tag: 'ST-AUD-004',
      category: 'Audio Gear',
      value: '₹3,40,000',
      status: 'available',
      location: 'Sound Vault - Locker 3',
      image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=600&q=80'
    },
    {
      name: 'Sony FX6 Cinema Camera',
      tag: 'ST-CAM-003',
      category: 'Camera & Lenses',
      value: '₹5,50,000',
      status: 'maintenance',
      location: 'Service Bay - Bay 2',
      image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=600&q=80'
    }
  ];

  const filteredPreviewItems = activeCategory === 'All' 
    ? previewItems 
    : previewItems.filter(item => item.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-gray-900 font-sans selection:bg-blue-100 selection:text-blue-900">
      
      {/* 1. Header Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-gray-900">StudioTrack</span>
              <span className="hidden sm:inline-block ml-2 text-[10px] uppercase font-extrabold tracking-wider bg-blue-50 text-[#2563EB] px-2 py-0.5 rounded-full border border-blue-200">
                Equipment Hub
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-gray-600">
            <a href="#features" className="hover:text-[#2563EB] transition-colors">Features</a>
            <a href="#trial" className="hover:text-[#2563EB] transition-colors flex items-center gap-1">
              <span>Pricing & Trial</span>
              <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.5 rounded-md font-bold">₹999/mo</span>
            </a>
            <a href="#showcase" className="hover:text-[#2563EB] transition-colors">Gear Showcase</a>
            <a href="#faq" className="hover:text-[#2563EB] transition-colors">FAQ</a>
            {onOpenContact && (
              <button 
                type="button" 
                onClick={onOpenContact} 
                className="hover:text-[#2563EB] transition-colors flex items-center gap-1 cursor-pointer font-bold text-xs text-gray-600"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Contact Us</span>
              </button>
            )}
          </nav>

          {/* Header Action Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <button
                onClick={onEnterDemo}
                className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-2 cursor-pointer transition-all"
              >
                <span>Go to Studio App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-3.5 py-2 text-xs font-bold text-gray-700 hover:text-gray-900 hover:bg-gray-100 rounded-xl cursor-pointer transition-colors"
                >
                  Sign In
                </button>
                <button
                  onClick={onStartTrial}
                  className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
                  <span>10-Day Free Trial</span>
                </button>
              </>
            )}
          </div>

        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-gray-200/60 bg-linear-to-b from-blue-50/50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            
            {/* Launch Banner Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-[#2563EB] text-xs font-extrabold shadow-2xs">
              <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>₹999/- Monthly Subscription • 10 Days Free Trial • Email & Google Auth</span>
            </div>

            {/* Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-gray-900 tracking-tight leading-tight">
              Studio Equipment Management Made <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 to-indigo-600">Effortless</span>
            </h1>

            {/* Subheading */}
            <p className="text-base sm:text-lg text-gray-600 font-medium max-w-2xl mx-auto leading-relaxed">
              Eliminate lost gear, streamline camera checkouts, track equipment damage, and verify crew members instantly using <span className="font-bold text-gray-900">Email ID</span> or <span className="font-bold text-gray-900">Google Sign-In</span>.
            </p>

            {/* Hero CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={onStartTrial}
                className="w-full sm:w-auto px-8 py-4 bg-[#2563EB] hover:bg-blue-700 text-white rounded-2xl text-sm font-extrabold shadow-xl shadow-blue-500/25 flex items-center justify-center gap-3 cursor-pointer transition-all hover:scale-[1.02]"
              >
                <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300 animate-pulse" />
                <span>Start 10-Day Free Trial (₹999/mo)</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={onEnterDemo}
                className="w-full sm:w-auto px-7 py-4 bg-white hover:bg-gray-50 border border-gray-300 text-gray-800 rounded-2xl text-sm font-bold flex items-center justify-center gap-2.5 cursor-pointer shadow-xs transition-all"
              >
                <Play className="w-4 h-4 text-[#2563EB] fill-[#2563EB]" />
                <span>Explore Live App Demo</span>
              </button>
            </div>

            {/* Feature Checkmarks */}
            <div className="pt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-bold text-gray-500">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>10 Days Free Trial</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>₹999/month After Trial</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Email & Google Auth</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>No Credit Card Needed</span>
              </div>
            </div>

          </div>

          {/* Hero Interactive App Card Preview */}
          <div className="mt-12 lg:mt-16 max-w-5xl mx-auto rounded-3xl border border-gray-200/80 bg-white p-4 sm:p-6 shadow-2xl shadow-gray-200/60 space-y-6">
            
            {/* Dashboard Mock Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-[#2563EB] rounded-xl font-bold text-xs flex items-center gap-1.5">
                  <Film className="w-4 h-4" />
                  <span>Live Studio Vault</span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Studio A Inventory Hub</h3>
                  <p className="text-[11px] text-gray-500">Real-time status synced with Cloud Firestore</p>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>98.4% Operational</span>
                </span>
                <span className="text-xs font-black text-gray-900 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                  Total Value: ₹45,80,000
                </span>
              </div>
            </div>

            {/* Live Stats Row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-400">Total Assets</span>
                <div className="text-lg font-black text-gray-900">142 Items</div>
                <span className="text-[10px] font-semibold text-emerald-600">✓ All Tagged with QR</span>
              </div>
              <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-600">Active Loans</span>
                <div className="text-lg font-black text-[#2563EB]">18 On Set</div>
                <span className="text-[10px] font-semibold text-blue-700">4 Due Today</span>
              </div>
              <div className="p-3.5 bg-amber-50/60 rounded-2xl border border-amber-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-amber-700">Pending Requests</span>
                <div className="text-lg font-black text-amber-900">3 Crew Requests</div>
                <span className="text-[10px] font-semibold text-amber-700">Needs Manager Approval</span>
              </div>
              <div className="p-3.5 bg-purple-50/60 rounded-2xl border border-purple-100 space-y-1">
                <span className="text-[10px] uppercase font-bold text-purple-700">Trial Status</span>
                <div className="text-lg font-black text-purple-900">10 Days Free</div>
                <span className="text-[10px] font-bold text-purple-700">₹999/month Plan</span>
              </div>
            </div>

            {/* Equipment Grid Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-gray-800">Recent Equipment Checkouts</span>
                <button 
                  onClick={onEnterDemo}
                  className="text-[#2563EB] font-bold hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>View Full Inventory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {previewItems.slice(0, 2).map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-gray-50/80 rounded-2xl border border-gray-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-xl object-cover shrink-0 border border-gray-200" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-bold text-[#2563EB] bg-blue-100 px-1.5 py-0.2 rounded-md">{item.tag}</span>
                          <span className="text-[10px] text-gray-500 truncate">{item.category}</span>
                        </div>
                        <h4 className="text-xs font-bold text-gray-900 truncate mt-0.5">{item.name}</h4>
                        <div className="text-[10px] font-bold text-gray-700">{item.value} • {item.location}</div>
                      </div>
                    </div>
                    <div>
                      {item.status === 'available' ? (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-lg text-[10px] font-bold shrink-0">Available</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-[10px] font-bold shrink-0">On Shoot</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 3. Subscription & 10-Day Trial Spotlight Section */}
      <section id="trial" className="py-16 sm:py-24 bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="px-3 py-1 bg-amber-100 text-amber-900 text-xs font-extrabold rounded-full border border-amber-200 uppercase tracking-wider">
              Transparent Pricing
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900">
              Monthly & Yearly Subscription with 10 Days Free Trial
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              Start completely free for 10 days. Choose flexible monthly or discounted yearly plans with zero commitment.
            </p>

            {/* Monthly / Yearly Toggle */}
            <div className="pt-2 flex items-center justify-center gap-2">
              <div className="p-1 bg-gray-100 rounded-2xl border border-gray-200 inline-flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setLandingBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                    landingBillingCycle === 'monthly'
                      ? 'bg-white text-[#2563EB] shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Monthly (₹999/mo)
                </button>
                <button
                  type="button"
                  onClick={() => setLandingBillingCycle('yearly')}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
                    landingBillingCycle === 'yearly'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span>Yearly (₹9,999/yr)</span>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black ${
                    landingBillingCycle === 'yearly' ? 'bg-emerald-800 text-amber-300' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    SAVE ~17%
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-4xl mx-auto grid md:grid-cols-12 gap-8 items-center">
            
            {/* Pricing Card */}
            <div className="md:col-span-7 bg-linear-to-br from-blue-900 via-slate-900 to-indigo-950 text-white p-8 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden border border-blue-800">
              
              <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none"></div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="px-3 py-1 bg-amber-400 text-slate-950 font-black text-[10px] rounded-full uppercase tracking-wider">
                    {landingBillingCycle === 'yearly' ? 'Best Value • 2 Months Free' : 'Most Popular Choice'}
                  </span>
                  <h3 className="text-xl font-black text-white mt-2">
                    Pro Studio Plan ({landingBillingCycle === 'yearly' ? 'Yearly' : 'Monthly'})
                  </h3>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center border border-white/20">
                  <CreditCard className="w-6 h-6 text-amber-300" />
                </div>
              </div>

              {/* Price Display */}
              <div className="border-y border-white/10 py-6 space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-black text-white">
                    {landingBillingCycle === 'yearly' ? '₹9,999' : '₹999'}
                  </span>
                  <span className="text-sm font-semibold text-blue-200">
                    {landingBillingCycle === 'yearly' ? '/ year (effective ~₹833/mo)' : '/ month'}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Sparkles className="w-4 h-4" />
                  <span>Includes 10 Days 100% Free Trial</span>
                </div>
                <p className="text-xs text-gray-300">
                  No credit card required to start trial. Cancel anytime with a single click.
                </p>
              </div>

              {/* Feature Checklist */}
              <div className="space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">Everything Included in Subscription:</span>
                <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-gray-200 font-medium">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Unlimited Equipment Tagging</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Email & Google Auth</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Instant QR Code Generation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Manager & Crew Role Access</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Damage Inspection Reports</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Overdue Loan Reminders</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Real-time Firestore Sync</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>24/7 Priority Support</span>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={onStartTrial}
                className="w-full py-3.5 bg-linear-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-lg flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <span>Claim 10-Day Free Trial (₹999/mo)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

            </div>

            {/* Trial Timeline Info Box */}
            <div className="md:col-span-5 space-y-6">
              
              <div className="bg-blue-50/70 p-6 rounded-3xl border border-blue-100 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">How the 10-Day Trial Works</h4>
                    <p className="text-xs text-gray-500">Step-by-step subscription flow</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-gray-700">
                  <div className="flex items-start gap-3 p-3 bg-white rounded-2xl border border-gray-100">
                    <span className="w-6 h-6 rounded-full bg-blue-100 text-[#2563EB] font-bold flex items-center justify-center shrink-0">1</span>
                    <div>
                      <span className="font-bold text-gray-900 block">Day 1: Instant Activation</span>
                      <p className="text-[11px] text-gray-500 mt-0.5">Register with your Email ID or Google Account. Access all features immediately.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-white rounded-2xl border border-gray-100">
                    <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-800 font-bold flex items-center justify-center shrink-0">2</span>
                    <div>
                      <span className="font-bold text-gray-900 block">Days 1 - 10: Unlimited Testing</span>
                      <p className="text-[11px] text-gray-500 mt-0.5">Tag gear, invite crew members, approve loans, and print QR stickers for free.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-white rounded-2xl border border-gray-100">
                    <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">3</span>
                    <div>
                      <span className="font-bold text-gray-900 block">Day 11: Continue for ₹999/mo</span>
                      <p className="text-[11px] text-gray-500 mt-0.5">Keep all your data intact and continue managing gear for just ₹999/month.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Money Back Guarantee Box */}
              <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center gap-3">
                <ShieldCheck className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h5 className="text-xs font-bold text-emerald-950">Risk-Free Guarantee</h5>
                  <p className="text-[11px] text-emerald-800 mt-0.5">If StudioTrack doesn't save your studio at least 5 hours a week, cancel before Day 10 with zero charges.</p>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* 4. Email & Google Auth Methods Section */}
      <section id="auth-methods" className="py-16 sm:py-24 bg-slate-50 border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
            <span className="px-3 py-1 bg-blue-100 text-[#2563EB] text-xs font-extrabold rounded-full border border-blue-200 uppercase tracking-wider">
              Secure Crew Login
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900">
              Log In With Email ID or Google Account
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              Camera operators, gaffers, sound engineers, and studio managers can sign in securely across any browser or mobile device.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            
            {/* Email Auth Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-md space-y-5 hover:border-blue-300 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#2563EB] flex items-center justify-center">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">1. Email ID & Password Auth</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Sign in using your registered studio email address and secure password. Perfect for all crew roles and studio management.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                  <span>Instant 10-day trial registration</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                  <span>Self-service password recovery email</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                  <span>Manager and Employee role selector</span>
                </li>
              </ul>
              <button
                onClick={() => onOpenAuth('login')}
                className="w-full py-2.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] font-bold rounded-xl text-xs cursor-pointer transition-colors"
              >
                Sign In with Email ID
              </button>
            </div>

            {/* Google Auth Card */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-md space-y-5 hover:border-blue-300 transition-all">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">2. Google One-Click Auth</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Log in instantly using your Google account without needing to remember extra passwords.
              </p>
              <ul className="space-y-2 text-xs font-semibold text-gray-700">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Fast single sign-on experience</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Firebase enterprise authentication security</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-purple-600" />
                  <span>Seamless sync across mobile and web</span>
                </li>
              </ul>
              <button
                onClick={() => onOpenAuth('login')}
                className="w-full py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded-xl text-xs cursor-pointer transition-colors"
              >
                Sign In with Google
              </button>
            </div>

          </div>

        </div>
      </section>

      {/* 5. Core Product Features Bento Grid */}
      <section id="features" className="py-16 sm:py-24 bg-white border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
            <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-extrabold rounded-full border border-gray-200 uppercase tracking-wider">
              Built for Production Studios
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900">
              Everything Your Studio Needs in One Place
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              Purpose-built for video production companies, film schools, rental houses, and broadcast stations.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white flex items-center justify-center">
                <QrCode className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Instant QR Code Asset Tagging</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Generate high-resolution QR stickers for camera bodies, lenses, and lighting cases. Scan with any mobile camera for instant checkout.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Studio Manager Approval Workflow</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Review incoming equipment requests, check project locations, set required return dates, and approve or reject with manager comments.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-amber-600 text-white flex items-center justify-center">
                <Wrench className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Damage & Repair Inspection Logs</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Log equipment condition upon check-in (Excellent, Fair, Damaged). Automatically flag items for maintenance to avoid broken gear on set.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Overdue Loan Reminders & Alerts</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Receive real-time notifications when gear passes its return date. Send one-click return reminders to crew members.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Crew Member Directory</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                Manage cinematographers, gaffers, and sound engineers. View active equipment assignments per employee at a glance.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 bg-gray-50 rounded-3xl border border-gray-200/80 space-y-3 hover:shadow-lg transition-all">
              <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900">Live Cloud Firestore Sync</h3>
              <p className="text-xs text-gray-600 leading-relaxed">
                All checkouts, returns, and inventory updates are synchronized instantly across all team devices in real-time.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 6. Interactive Gear Showcase Preview */}
      <section id="showcase" className="py-16 sm:py-24 bg-slate-50 border-b border-gray-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">Live Gear Vault Preview</span>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 mt-1">Explore Studio Equipment Catalog</h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-200">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredPreviewItems.map((item, idx) => (
              <div key={idx} className="bg-white rounded-3xl border border-gray-200 p-4 space-y-3 shadow-xs hover:shadow-md transition-all">
                <div className="relative h-40 rounded-2xl overflow-hidden bg-gray-100 border border-gray-100">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  <span className="absolute top-2 left-2 px-2 py-0.5 bg-slate-900/80 backdrop-blur-md text-white rounded-md text-[10px] font-bold">
                    {item.tag}
                  </span>
                  <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    item.status === 'available' ? 'bg-emerald-500 text-white' :
                    item.status === 'assigned' ? 'bg-blue-600 text-white' : 'bg-amber-500 text-white'
                  }`}>
                    {item.status === 'available' ? 'Available' : item.status === 'assigned' ? 'On Set' : 'Maintenance'}
                  </span>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-gray-900 truncate">{item.name}</h4>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 mt-1">
                    <span>{item.location}</span>
                    <span className="font-bold text-gray-900">{item.value}</span>
                  </div>
                </div>

                <button
                  onClick={onEnterDemo}
                  className="w-full py-2 bg-gray-100 hover:bg-[#2563EB] hover:text-white text-gray-800 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Request in App
                </button>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 7. FAQ Section */}
      <section id="faq" className="py-16 sm:py-24 bg-white border-b border-gray-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3">
            <span className="px-3 py-1 bg-blue-100 text-[#2563EB] text-xs font-extrabold rounded-full border border-blue-200 uppercase tracking-wider">
              Got Questions?
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-gray-900">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-gray-600 font-medium">
              Everything you need to know about our ₹999/month plan and 10-day free trial.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="border border-gray-200 rounded-2xl overflow-hidden transition-all bg-gray-50/50"
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer font-bold text-xs sm:text-sm text-gray-900 bg-white hover:bg-gray-50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#2563EB] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-5 pt-2 text-xs text-gray-600 leading-relaxed border-t border-gray-100 bg-gray-50/80">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* 8. Bottom Conversion Call-to-Action Banner */}
      <section className="py-16 sm:py-20 bg-linear-to-r from-blue-600 via-indigo-600 to-blue-700 text-white relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          
          <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-amber-300 text-xs font-black">
            <Sparkles className="w-4 h-4 fill-amber-300" />
            <span>10 Days Free Trial • ₹999/month Subscription</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
            Ready to Take Full Control of Your Studio Gear?
          </h2>

          <p className="text-xs sm:text-base text-blue-100 max-w-xl mx-auto font-medium">
            Join professional film crews, video agencies, and rental houses managing thousands of equipment assets with StudioTrack.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onStartTrial}
              className="w-full sm:w-auto px-8 py-4 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black rounded-2xl text-sm shadow-xl flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02]"
            >
              <Sparkles className="w-5 h-5 text-slate-950 fill-slate-950" />
              <span>Start Your 10-Day Free Trial</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={() => onOpenAuth('login')}
              className="w-full sm:w-auto px-7 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/30 font-bold rounded-2xl text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>Sign In to Account</span>
            </button>
          </div>

        </div>
      </section>

      {/* 9. Footer */}
      <footer className="bg-slate-950 text-gray-400 py-12 text-xs border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-8 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#2563EB] text-white flex items-center justify-center">
                <Film className="w-4 h-4" />
              </div>
              <span className="text-base font-black text-white">StudioTrack</span>
            </div>

            <div className="text-center sm:text-right text-[11px] text-gray-500">
              Subscription: <span className="text-white font-bold">₹999 / month</span> • <span className="text-amber-400 font-bold">10 Days Free Trial</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-gray-500">
            <div>© 2026 StudioTrack Equipment Management System. All rights reserved.</div>
            <div className="flex items-center gap-6">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#trial" className="hover:text-white transition-colors">Pricing Plan</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
              {onOpenContact && (
                <button 
                  type="button" 
                  onClick={onOpenContact}
                  className="hover:text-white text-[#2563EB] font-bold transition-colors cursor-pointer"
                >
                  Contact Us
                </button>
              )}
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};
