import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Menu, 
  Search, 
  Plus, 
  UserPlus,
  LogOut, 
  ShieldCheck, 
  UserCheck, 
  ChevronDown,
  User,
  Sparkles,
  CheckCircle2
} from 'lucide-react';
import { NotificationDropdown } from './NotificationDropdown';

interface TopNavProps {
  onOpenMobileMenu: () => void;
  onOpenUpgradeModal?: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onOpenMobileMenu, onOpenUpgradeModal }) => {
  const { 
    currentTab, 
    searchQuery, 
    setSearchQuery, 
    setIsNewEquipmentModalOpen, 
    setIsNewRequestModalOpen,
    setIsEmployeeModalOpen,
    setIsNotificationHistoryModalOpen,
    requests,
    showToast
  } = useApp();

  const { userProfile, role, isStudioManager, isManager, logout } = useAuth();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const tabTitleMap: Record<string, string> = {
    landing: 'Landing',
    dashboard: 'Dashboard',
    equipment: 'Equipment',
    categories: 'Categories',
    employees: 'Employees',
    requests: 'Requests',
    assignments: 'Assignments',
    returns: 'Returns',
    reports: 'Reports',
    contact: 'Contact Us',
    settings: 'Settings'
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;

  const handleLogout = async () => {
    try {
      await logout();
      showToast('Logged Out', 'You have been safely signed out.');
    } catch (err) {
      console.error(err);
    }
  };

  const displayName = userProfile?.displayName || 'Studio Member';
  const email = userProfile?.email || '';
  const userInitials = displayName
    ? displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'ST';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 sticky top-0 z-30 shadow-2xs">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg lg:hidden cursor-pointer"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center text-xs sm:text-sm text-gray-500 font-medium">
          <span className="hidden sm:inline">StudioTrack</span>
          <span className="mx-2 text-gray-300 hidden sm:inline">/</span>
          <span className="text-gray-900 font-bold capitalize">{tabTitleMap[currentTab] || currentTab}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="global-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search equipment, tag, crew..."
            className="bg-gray-100 border-none rounded-full pl-9 pr-4 py-1.5 text-xs sm:text-sm w-32 sm:w-56 lg:w-64 focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition-all text-gray-900 placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          )}
        </div>

        {/* Quick Action buttons */}
        <div className="hidden md:flex items-center gap-2">
          {isManager && (
            <button
              id="btn-quick-add-employee"
              onClick={() => setIsEmployeeModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Employee</span>
            </button>
          )}

          <button
            id="btn-quick-new-request"
            onClick={() => setIsNewRequestModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-gray-500" />
            <span>Request</span>
          </button>

          {isManager && (
            <button
              id="btn-quick-register-item"
              onClick={() => setIsNewEquipmentModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Item</span>
            </button>
          )}
        </div>

        {/* Notification Bell Dropdown */}
        <NotificationDropdown onOpenHistory={() => setIsNotificationHistoryModalOpen(true)} />

        {/* Trial / Subscription Status Badge */}
        {userProfile?.subscriptionStatus === 'subscribed' ? (
          <button
            onClick={onOpenUpgradeModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full text-xs font-bold shadow-2xs transition-all cursor-pointer hover:scale-[1.02]"
            title="Click to view payment options & plan details"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Pro Plan (₹999/mo)</span>
          </button>
        ) : (
          <button
            onClick={onOpenUpgradeModal}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-full text-xs font-bold shadow-2xs transition-all cursor-pointer hover:scale-[1.02]"
            title="Click to Upgrade Plan to ₹999/month"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
            <span>10-Day Free Trial ({userProfile?.trialDaysRemaining ?? 10} Days Remaining) • Upgrade</span>
          </button>
        )}

        {/* Role Badge Pill */}
        <div className="hidden lg:flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-bold text-[#2563EB]">
          {isStudioManager ? (
            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
          ) : (
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          )}
          <span>{role}</span>
        </div>

        {/* User Profile Dropdown */}
        <div className="relative pl-2 border-l border-gray-200">
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity cursor-pointer focus:outline-none"
          >
            {userProfile?.avatar ? (
              <img
                src={userProfile.avatar}
                alt={displayName}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-blue-200 shadow-2xs"
              />
            ) : (
              <div className="w-8 h-8 bg-blue-100 text-[#2563EB] rounded-full flex items-center justify-center text-xs font-bold border border-blue-200 shadow-2xs">
                {userInitials}
              </div>
            )}
            <div className="hidden xl:block text-left">
              <div className="text-xs font-bold text-gray-900 leading-none">{displayName}</div>
              <div className="text-[10px] text-gray-400 leading-tight mt-0.5">{role}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-400 hidden xl:block" />
          </button>

          {/* User Popover Menu */}
          {userDropdownOpen && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setUserDropdownOpen(false)} 
              />
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-gray-200 shadow-xl z-50 p-2 space-y-1 text-xs">
                <div className="p-2 border-b border-gray-100">
                  <div className="font-bold text-gray-900">{displayName}</div>
                  <div className="text-[11px] text-gray-500 truncate">{email}</div>
                  <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-50 text-[10px] font-bold text-[#2563EB]">
                    {role}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 p-2 hover:bg-rose-50 text-rose-600 rounded-xl font-bold transition-colors cursor-pointer text-left"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
