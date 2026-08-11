import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { PageTab } from '../../types';
import { 
  LayoutGrid, 
  Wrench, 
  Folder, 
  Users, 
  Mail, 
  Link2, 
  RotateCcw, 
  BarChart3, 
  Settings,
  ShieldCheck,
  UserCheck,
  LogOut,
  X,
  Sparkles,
  MessageSquare
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onOpenUpgradeModal?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile, onOpenUpgradeModal }) => {
  const { currentTab, setCurrentTab, requests, assignments, showToast } = useApp();
  const { userProfile, role, isStudioManager, logout } = useAuth();

  const pendingRequestsCount = requests.filter((r) => r.status === 'pending').length;
  const overdueAssignmentsCount = assignments.filter((a) => a.status === 'overdue').length;

  const navItems: { id: PageTab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string; managerOnly?: boolean }[] = [
    { id: 'landing', label: 'Landing Page', icon: <Sparkles className="w-4 h-4 text-amber-500 fill-amber-500" /> },
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutGrid className="w-4 h-4" /> },
    { id: 'equipment', label: 'Equipment', icon: <Wrench className="w-4 h-4" /> },
    { id: 'categories', label: 'Categories', icon: <Folder className="w-4 h-4" /> },
    { id: 'employees', label: 'Employees', icon: <Users className="w-4 h-4" /> },
    { 
      id: 'requests', 
      label: 'Requests', 
      icon: <Mail className="w-4 h-4" />,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined,
      badgeColor: 'bg-yellow-100 text-yellow-800'
    },
    { 
      id: 'assignments', 
      label: 'Assignments', 
      icon: <Link2 className="w-4 h-4" />,
      badge: overdueAssignmentsCount > 0 ? overdueAssignmentsCount : undefined,
      badgeColor: 'bg-red-100 text-red-700'
    },
    { id: 'returns', label: 'Returns', icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'reports', label: 'Reports', icon: <BarChart3 className="w-4 h-4" />, managerOnly: true },
    { id: 'contact', label: 'Contact Us', icon: <MessageSquare className="w-4 h-4" /> },
  ];

  const handleSelectTab = (tab: PageTab) => {
    setCurrentTab(tab);
    if (onCloseMobile) onCloseMobile();
  };

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Signed Out', 'You have been logged out.');
    } catch (err) {
      console.error(err);
    }
  };

  const visibleNavItems = navItems.filter(item => !item.managerOnly || isStudioManager);

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Element */}
      <aside 
        id="sidebar-container"
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-white border-r border-gray-200 flex flex-col transition-transform duration-200 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-gray-100/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#2563EB] rounded-lg flex items-center justify-center text-white font-bold text-xl shadow-xs">
              S
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-gray-900 leading-tight">StudioTrack</h1>
              <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Asset Manager</p>
            </div>
          </div>
          <button 
            onClick={onCloseMobile} 
            className="lg:hidden p-1 text-gray-400 hover:text-gray-600 rounded-md cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Role Card */}
        <div className="px-3 pt-3">
          <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100/80 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center border border-blue-200 shrink-0">
              {isStudioManager ? (
                <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
              ) : (
                <UserCheck className="w-4 h-4 text-emerald-600" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-bold text-gray-900 truncate">{userProfile?.displayName || 'User'}</div>
              <div className="text-[10px] font-semibold text-blue-700 mt-0.5">{role}</div>
            </div>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto">
          {visibleNavItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleSelectTab(item.id)}
                className={`
                  w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer text-left
                  ${isActive 
                    ? 'bg-blue-50/80 text-[#2563EB] font-semibold border border-blue-100/50 shadow-2xs' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}
                `}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-[#2563EB]' : 'text-gray-400 group-hover:text-gray-600'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-blue-100 text-blue-700'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Trial / Subscription Badge Card - Positioned directly below Reports */}
          {isStudioManager && (
            <div className="pt-3 mt-2 border-t border-gray-100">
              {userProfile?.subscriptionStatus === 'subscribed' ? (
                <div 
                  onClick={onOpenUpgradeModal}
                  className="p-3 bg-emerald-50/80 hover:bg-emerald-100/80 rounded-xl border border-emerald-200/80 flex items-center justify-between cursor-pointer transition-colors"
                  title="Click to view payment options"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-[11px] font-black text-emerald-900 truncate">Pro Studio Plan</div>
                      <div className="text-[10px] text-emerald-700 font-bold truncate">
                        Active Subscriber
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); onOpenUpgradeModal?.(); }}
                    className="text-[10px] font-black text-emerald-700 bg-white px-2 py-1 rounded-md border border-emerald-200 hover:bg-emerald-50 cursor-pointer transition-colors shrink-0"
                  >
                    Options
                  </button>
                </div>
              ) : (
                <div className="p-3 bg-amber-50/90 rounded-xl border border-amber-200 space-y-2 shadow-2xs">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6.5 h-6.5 rounded-lg bg-amber-200/80 flex items-center justify-center shrink-0">
                        <Sparkles className="w-3.5 h-3.5 text-amber-800 fill-amber-600" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] font-black text-amber-950 leading-tight">10-Day Free Trial</div>
                        <div className="text-[10px] text-amber-800 font-black">
                          {userProfile?.trialDaysRemaining ?? 10} Days Remaining
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={onOpenUpgradeModal}
                      className="text-[10px] font-black text-white bg-[#2563EB] hover:bg-blue-700 px-2.5 py-1 rounded-lg cursor-pointer transition-colors shadow-xs shrink-0"
                    >
                      Upgrade
                    </button>
                  </div>

                  {/* Visual Progress bar */}
                  <div className="space-y-1 pt-0.5">
                    <div className="flex justify-between items-center text-[9px] font-extrabold text-amber-900">
                      <span>{userProfile?.trialDaysRemaining ?? 10} of 10 days left</span>
                      <span>{Math.round(((userProfile?.trialDaysRemaining ?? 10) / 10) * 100)}%</span>
                    </div>
                    <div className="w-full h-2 bg-amber-200/80 rounded-full overflow-hidden p-0.5">
                      <div 
                        className="h-full bg-amber-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, ((userProfile?.trialDaysRemaining ?? 10) / 10) * 100))}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Settings & Logout Footer */}
        <div className="p-3 border-t border-gray-200 bg-gray-50/50 space-y-1">
          <button
            id="nav-item-contact-footer"
            onClick={() => handleSelectTab('contact')}
            className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer
              ${currentTab === 'contact' 
                ? 'bg-blue-50 text-[#2563EB] font-semibold border border-blue-100/50' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}
            `}
          >
            <MessageSquare className="w-4 h-4 text-blue-600" />
            <span className="font-bold text-gray-900">Contact Us</span>
          </button>

          <button
            id="nav-item-settings"
            onClick={() => handleSelectTab('settings')}
            className={`
              w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer
              ${currentTab === 'settings' 
                ? 'bg-blue-50 text-[#2563EB] font-semibold border border-blue-100/50' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}
            `}
          >
            <Settings className="w-4 h-4 text-gray-500" />
            <span>Studio Settings</span>
          </button>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
