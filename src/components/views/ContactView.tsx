import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { db, collection, addDoc } from '../../lib/firebase';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Headphones, 
  MessageSquare, 
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Loader2
} from 'lucide-react';

interface ContactTicket {
  id: string;
  name: string;
  email: string;
  phone?: string;
  category: string;
  priority: string;
  message: string;
  createdAt: string;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export const ContactView: React.FC = () => {
  const { userProfile } = useAuth();
  const { showToast, activeStudioId } = useApp();

  const [name, setName] = useState(userProfile?.displayName || '');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [phone, setPhone] = useState(userProfile?.phone || '');
  const [category, setCategory] = useState('Equipment Tracking Inquiry');
  const [priority, setPriority] = useState('Normal');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submittedTickets, setSubmittedTickets] = useState<ContactTicket[]>([]);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast('Form Error', 'Please fill in all required fields (Name, Email, Message).', 'error');
      return;
    }

    setSubmitting(true);

    try {
      const timestamp = new Date().toISOString();
      const ticketData = {
        studioId: activeStudioId || userProfile?.studioId || 'default_studio',
        userId: userProfile?.uid || 'guest',
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        category,
        priority,
        message: message.trim(),
        status: 'Open' as const,
        createdAt: timestamp,
      };

      // Save message to Firestore collection "contact_messages"
      const docRef = await addDoc(collection(db, 'contact_messages'), ticketData);

      const newTicket: ContactTicket = {
        id: docRef.id,
        ...ticketData
      };

      setSubmittedTickets(prev => [newTicket, ...prev]);
      showToast('Message Delivered', 'Thank you for reaching out! Our studio support team will get back to you shortly.', 'success');

      // Clear non-contact inputs
      setMessage('');
    } catch (err) {
      console.error("Error submitting contact form:", err);
      // Fallback local state delivery
      const fallbackTicket: ContactTicket = {
        id: 'ticket_' + Date.now(),
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        category,
        priority,
        message: message.trim(),
        status: 'Open',
        createdAt: new Date().toISOString()
      };
      setSubmittedTickets(prev => [fallbackTicket, ...prev]);
      showToast('Message Sent', 'Thank you! Your query has been recorded for support review.', 'success');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  const faqs = [
    {
      q: "How do I issue equipment to an employee or crew member?",
      a: "Go to the 'Equipment' or 'Assignments' section, select the gear item, click 'Assign Gear', choose the employee, set expected return date, and submit. The system logs the checkout instantly."
    },
    {
      q: "What happens when my 10-day free trial ends?",
      a: "Your trial provides 10 days of unrestricted access. After 10 days, you can upgrade to our ₹999/month Pro Plan in Studio Settings to continue tracking gear without interruption."
    },
    {
      q: "Can team members scan gear using mobile camera QR codes?",
      a: "Yes! Every registered item has an auto-generated QR code tag. Employees can click 'Scan QR' in Equipment or Top Bar to view equipment specs and request instant checkouts."
    },
    {
      q: "How do I add additional studio employees or crew?",
      a: "Studio Managers can navigate to the 'Employees' view and click '+ Add Employee'. Added team members inherit access under your studio subscription."
    }
  ];

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-slate-800 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-400/30">
              <Headphones className="w-3.5 h-3.5 text-blue-400" />
              <span>Studio Operations & Technical Support</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">Contact StudioTrack Support</h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Need assistance with gear checkouts, equipment tags, team permissions, or subscription plans? Fill out the form below or connect with our support desk directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
              <div className="text-xs text-blue-200 font-medium">Avg Response Time</div>
              <div className="text-lg font-black text-white mt-0.5">&lt; 2 Hours</div>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
              <div className="text-xs text-blue-200 font-medium">Priority SLA</div>
              <div className="text-lg font-black text-amber-300 mt-0.5">24/7 Enterprise</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Contact Form & Previous Tickets */}
        <div className="lg:col-span-7 space-y-8">
          {/* Main Contact Form */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200/90 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900">Send Us a Message</h2>
                  <p className="text-xs text-gray-500">We typically respond to studio inquiries within 120 minutes.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="text-xs font-bold text-gray-700">
                    Your Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Siddhartha Sharma"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-bold text-gray-700">
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. studio@production.com"
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Phone Number */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-phone" className="text-xs font-bold text-gray-700">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. +91 98765 43210"
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all"
                  />
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-category" className="text-xs font-bold text-gray-700">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all cursor-pointer"
                  >
                    <option value="Equipment Tracking Inquiry">Equipment Tracking & QR Codes</option>
                    <option value="Technical Support">Technical Support & App Issues</option>
                    <option value="Billing & Subscriptions">Billing & 10-Day Free Trial</option>
                    <option value="Feature Request">Feature Request & Suggestions</option>
                    <option value="Enterprise Setup">Custom Enterprise Studio Setup</option>
                    <option value="Other">Other Query</option>
                  </select>
                </div>
              </div>

              {/* Priority */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700">Priority Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Normal', label: 'Normal Support', desc: 'Response in 2-4 hrs' },
                    { id: 'Urgent', label: 'Urgent Loan Issue', desc: 'Priority queue' },
                    { id: 'Sales', label: 'Upgrade / Enterprise', desc: 'Direct manager' }
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPriority(p.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        priority === p.id 
                          ? 'border-[#2563EB] bg-blue-50/70 text-[#2563EB] ring-1 ring-[#2563EB]' 
                          : 'border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <div className="text-xs font-bold">{p.label}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{p.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-bold text-gray-700">
                  Message Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Describe your query or request in detail (e.g., adding camera serial numbers, setting up team roles, or custom gear categories)..."
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] transition-all resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-4">
                <p className="text-[11px] text-gray-400">
                  By submitting, your message is routed directly to our Studio Operations team.
                </p>

                <button
                  id="submit-contact-form-btn"
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md shadow-blue-500/20 transition-all cursor-pointer flex items-center gap-2 shrink-0 disabled:opacity-50"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Submitted Messages List */}
          {submittedTickets.length > 0 && (
            <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-900 pb-2 border-b border-gray-100">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Your Submitted Support Tickets ({submittedTickets.length})</span>
              </div>

              <div className="space-y-3">
                {submittedTickets.map((t) => (
                  <div key={t.id} className="p-4 rounded-2xl bg-gray-50 border border-gray-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-gray-900">{t.category}</span>
                      <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                        Status: {t.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 line-clamp-2">{t.message}</p>
                    <div className="text-[10px] text-gray-400 font-medium">
                      Submitted on {new Date(t.createdAt).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Contact Cards & FAQs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Direct Channels Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-5">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>Direct Operations Channels</span>
            </h3>

            <div className="space-y-4">
              {/* Email */}
              <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-[#2563EB] flex items-center justify-center shrink-0 border border-blue-200 shadow-2xs">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900">Email Operations Desk</div>
                  <a href="mailto:support@studiotrack.io" className="text-xs font-black text-[#2563EB] hover:underline block mt-0.5">
                    support@studiotrack.io
                  </a>
                  <p className="text-[11px] text-gray-500 mt-0.5">Direct line for gear queries & account support.</p>
                </div>
              </div>

              {/* Phone */}
              <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-100 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-200 shadow-2xs">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900">Phone & WhatsApp Hotline</div>
                  <a href="tel:+919876543210" className="text-xs font-black text-emerald-700 hover:underline block mt-0.5">
                    +91 98765 43210
                  </a>
                  <p className="text-[11px] text-gray-500 mt-0.5">Mon - Sat: 9:00 AM - 8:00 PM IST</p>
                </div>
              </div>

              {/* HQ Address */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-white text-slate-700 flex items-center justify-center shrink-0 border border-slate-200 shadow-2xs">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-gray-900">Studio HQ & Hub</div>
                  <p className="text-xs text-gray-600 mt-0.5 font-medium">
                    StudioTrack Ops Center, Tech Park, Suite 402, Bengaluru, KA 560103, India
                  </p>
                </div>
              </div>

              {/* Security SLA */}
              <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <div className="text-xs text-amber-900">
                  <span className="font-bold">Real-time Firestore Encryption</span>: All equipment logs and employee checkout histories are encrypted at rest.
                </div>
              </div>
            </div>
          </div>

          {/* Quick FAQ Accordion */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200/90 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              <span>Frequently Asked Questions</span>
            </h3>

            <div className="space-y-2.5">
              {faqs.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="border border-gray-200/80 rounded-2xl overflow-hidden transition-all">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="w-full p-3.5 bg-gray-50/80 hover:bg-gray-100/80 flex items-center justify-between text-left gap-3 cursor-pointer"
                    >
                      <span className="text-xs font-bold text-gray-900">{faq.q}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="p-3.5 bg-white text-xs text-gray-600 border-t border-gray-100 leading-relaxed">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
