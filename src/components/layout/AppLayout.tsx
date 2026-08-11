import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { AuthView } from '../auth/AuthView';
import { LandingPage } from '../landing/LandingPage';
import { DashboardView } from '../views/DashboardView';
import { EquipmentView } from '../views/EquipmentView';
import { CategoriesView } from '../views/CategoriesView';
import { EmployeesView } from '../views/EmployeesView';
import { RequestsView } from '../views/RequestsView';
import { AssignmentsView } from '../views/AssignmentsView';
import { ReturnsView } from '../views/ReturnsView';
import { ReportsView } from '../views/ReportsView';
import { ContactView } from '../views/ContactView';
import { SettingsView } from '../views/SettingsView';
import { NewEquipmentModal } from '../modals/NewEquipmentModal';
import { NewRequestModal } from '../modals/NewRequestModal';
import { ProcessReturnModal } from '../modals/ProcessReturnModal';
import { EquipmentDetailModal } from '../modals/EquipmentDetailModal';
import { EmployeeModal } from '../modals/EmployeeModal';
import { QRCodeModal } from '../modals/QRCodeModal';
import { NotificationHistoryModal } from '../modals/NotificationHistoryModal';
import { TrialGateModal } from '../modals/TrialGateModal';
import { ToastContainer } from '../ui/ToastContainer';
import { Loader2, ShieldAlert, Film } from 'lucide-react';

export const AppLayout: React.FC = () => {
  const { currentTab, setCurrentTab } = useApp();
  const { user, userProfile, loading, isStudioManager } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Unauthenticated landing vs auth state
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [authFormMode, setAuthFormMode] = useState<'login' | 'register'>('login');

  // 1. Loading State
  if (loading) {
    return (
      <div className="h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shadow-lg shadow-blue-500/20">
          <Film className="w-6 h-6 animate-pulse" />
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-gray-700">
          <Loader2 className="w-4 h-4 text-[#2563EB] animate-spin" />
          <span>Authenticating StudioTrack Session...</span>
        </div>
      </div>
    );
  }

  // 2. Unauthenticated Experience (Landing Page with Auth Form)
  if (!user) {
    if (showAuthForm) {
      return (
        <AuthView
          initialMode={authFormMode}
          onBackToLanding={() => setShowAuthForm(false)}
        />
      );
    }

    return (
      <LandingPage
        onStartTrial={() => {
          setAuthFormMode('register');
          setShowAuthForm(true);
        }}
        onOpenAuth={(mode = 'login') => {
          setAuthFormMode(mode);
          setShowAuthForm(true);
        }}
        onEnterDemo={() => {
          setAuthFormMode('login');
          setShowAuthForm(true);
        }}
      />
    );
  }

  // 3. Render Views with Role Protection
  const renderView = () => {
    // Landing Page tab inside App
    if (currentTab === 'landing') {
      return (
        <LandingPage
          onStartTrial={() => setCurrentTab('dashboard')}
          onOpenAuth={() => setCurrentTab('dashboard')}
          onEnterDemo={() => setCurrentTab('dashboard')}
          onOpenContact={() => setCurrentTab('contact')}
        />
      );
    }

    // Role Gate for Manager-Only tabs (reports)
    if (currentTab === 'reports' && !isStudioManager) {
      return (
        <div className="max-w-xl mx-auto my-12 bg-white p-8 rounded-3xl border border-gray-200 shadow-xs text-center space-y-4">
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-100">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-gray-900">Studio Manager Access Required</h2>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            The <span className="font-bold capitalize">{currentTab}</span> view contains sensitive operational analytics and employee records restricted to Studio Managers.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs transition-colors"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      );
    }

    switch (currentTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'equipment':
        return <EquipmentView />;
      case 'categories':
        return <CategoriesView />;
      case 'employees':
        return <EmployeesView />;
      case 'requests':
        return <RequestsView />;
      case 'assignments':
        return <AssignmentsView />;
      case 'returns':
        return <ReturnsView />;
      case 'reports':
        return <ReportsView />;
      case 'contact':
        return <ContactView />;
      case 'settings':
        return <SettingsView onOpenUpgradeModal={() => setShowUpgradeModal(true)} />;
      default:
        return <DashboardView />;
    }
  };

  const subStatus = userProfile?.subscriptionStatus;

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] font-sans overflow-hidden text-gray-900 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Sidebar Navigation */}
      <Sidebar 
        mobileOpen={mobileSidebarOpen} 
        onCloseMobile={() => setMobileSidebarOpen(false)} 
        onOpenUpgradeModal={() => setShowUpgradeModal(true)}
      />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Header Navigation Bar */}
        <TopNav 
          onOpenMobileMenu={() => setMobileSidebarOpen(true)} 
          onOpenUpgradeModal={() => setShowUpgradeModal(true)}
        />

        {/* Viewport Workspace Content */}
        <main className={`flex-1 overflow-y-auto space-y-6 ${currentTab === 'landing' ? 'p-0' : 'p-4 sm:p-6 lg:p-8'}`}>
          {renderView()}
        </main>
      </div>

      {/* Trial Gate Modal Overlay: Start Trial (not started) */}
      {(!subStatus || subStatus === 'not_started') && (
        <TrialGateModal mode="start_trial" />
      )}

      {/* Trial Gate Modal Overlay: Expired Trial (requires upgrade) */}
      {subStatus === 'expired' && (
        <TrialGateModal mode="upgrade_required" />
      )}

      {/* Manual Upgrade Modal */}
      {showUpgradeModal && (
        <TrialGateModal 
          mode="manual_upgrade" 
          onClose={() => setShowUpgradeModal(false)} 
        />
      )}

      {/* Global Modals & Dialogs */}
      <NewEquipmentModal />
      <NewRequestModal />
      <ProcessReturnModal />
      <EmployeeModal />
      <EquipmentDetailModal />
      <QRCodeModal />
      <NotificationHistoryModal />

      {/* Toast Notification Stack */}
      <ToastContainer />
    </div>
  );
};
