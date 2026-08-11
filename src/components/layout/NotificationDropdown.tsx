import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Bell, 
  Check, 
  CheckCheck, 
  FileText, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  History, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { NotificationType, PageTab } from '../../types';

interface NotificationDropdownProps {
  onOpenHistory: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ onOpenHistory }) => {
  const { 
    notifications, 
    markNotificationAsRead, 
    markAllNotificationsAsRead, 
    setCurrentTab,
    setIsNotificationHistoryModalOpen 
  } = useApp();

  const { isStudioManager, role } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'manager' | 'employee'>('all');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filter relevant notifications based on current role context or selected tab
  const relevantRole = isStudioManager ? 'manager' : 'employee';

  const roleFilteredNotifications = notifications.filter(n => {
    if (n.targetRole === 'all') return true;
    if (isStudioManager) return n.targetRole === 'manager';
    return n.targetRole === 'employee';
  });

  const unreadNotifications = roleFilteredNotifications.filter(n => !n.read);
  const unreadCount = unreadNotifications.length;

  const displayNotifications = roleFilteredNotifications.filter(n => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'manager') return n.targetRole === 'manager' || n.targetRole === 'all';
    if (activeFilter === 'employee') return n.targetRole === 'employee' || n.targetRole === 'all';
    return true;
  });

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'new_request':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'return_submitted':
        return <RotateCcw className="w-4 h-4 text-emerald-600" />;
      case 'damage_report':
        return <AlertTriangle className="w-4 h-4 text-rose-600" />;
      case 'request_approved':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600" />;
      case 'request_rejected':
        return <XCircle className="w-4 h-4 text-amber-600" />;
      case 'return_reminder':
        return <Clock className="w-4 h-4 text-purple-600" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const getNotificationBadgeColor = (type: NotificationType) => {
    switch (type) {
      case 'new_request':
        return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'return_submitted':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'damage_report':
        return 'bg-rose-50 border-rose-200 text-rose-700';
      case 'request_approved':
        return 'bg-emerald-50 border-emerald-200 text-emerald-700';
      case 'request_rejected':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'return_reminder':
        return 'bg-purple-50 border-purple-200 text-purple-700';
      default:
        return 'bg-gray-50 border-gray-200 text-gray-700';
    }
  };

  const handleNotificationClick = (notifId: string, linkTab?: PageTab) => {
    markNotificationAsRead(notifId);
    if (linkTab) {
      setCurrentTab(linkTab);
    }
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        id="btn-notifications-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-all relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
        title={`${unreadCount} unread notifications for ${role}`}
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-4 px-1 bg-amber-500 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center ring-2 ring-white shadow-xs">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-gray-200 shadow-2xl z-50 overflow-hidden text-xs animate-in fade-in zoom-in-95 duration-150">
          {/* Header */}
          <div className="p-3.5 border-b border-gray-100 bg-gray-50/80 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 text-[#2563EB] rounded-lg">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold">
                      {unreadCount} new
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-gray-500">
                  Showing alerts for <span className="font-semibold text-gray-700">{role}</span>
                </p>
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={() => markAllNotificationsAsRead(relevantRole)}
                className="flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                title="Mark all as read"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark read</span>
              </button>
            )}
          </div>

          {/* Quick Filter Tabs */}
          <div className="px-3 py-2 bg-white border-b border-gray-100 flex items-center gap-1 overflow-x-auto text-[11px]">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              All ({roleFilteredNotifications.length})
            </button>
            <button
              onClick={() => setActiveFilter('unread')}
              className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === 'unread'
                  ? 'bg-amber-500 text-white'
                  : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              Unread ({unreadCount})
            </button>
            {isStudioManager ? (
              <button
                onClick={() => setActiveFilter('manager')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeFilter === 'manager'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                Manager Alerts
              </button>
            ) : (
              <button
                onClick={() => setActiveFilter('employee')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer whitespace-nowrap ${
                  activeFilter === 'employee'
                    ? 'bg-emerald-600 text-white'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                My Updates
              </button>
            )}
          </div>

          {/* Notification Items List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-gray-100">
            {displayNotifications.length === 0 ? (
              <div className="py-10 px-4 text-center">
                <Sparkles className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="font-semibold text-gray-700">All caught up!</p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  No {activeFilter !== 'all' ? activeFilter : ''} notifications right now.
                </p>
              </div>
            ) : (
              displayNotifications.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleNotificationClick(notif.id, notif.linkTab)}
                  className={`p-3.5 transition-colors flex items-start gap-3 cursor-pointer group ${
                    notif.read ? 'bg-white hover:bg-gray-50/80' : 'bg-blue-50/40 hover:bg-blue-50/70'
                  }`}
                >
                  <div className={`p-2 rounded-xl border ${getNotificationBadgeColor(notif.type)} shrink-0 shadow-2xs mt-0.5`}>
                    {getNotificationIcon(notif.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs ${notif.read ? 'font-semibold text-gray-800' : 'font-extrabold text-gray-900'}`}>
                        {notif.title}
                      </h4>
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        {notif.timestamp}
                      </span>
                    </div>

                    <p className="text-[11px] text-gray-600 mt-1 line-clamp-2 leading-relaxed">
                      {notif.message}
                    </p>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-gray-400 capitalize bg-gray-100 px-1.5 py-0.5 rounded">
                          {notif.type.replace('_', ' ')}
                        </span>
                        {notif.relatedId && (
                          <span className="text-[10px] font-mono text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                            #{notif.relatedId}
                          </span>
                        )}
                      </div>

                      <span className="text-[10px] font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-0.5">
                        View details <ChevronRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>

                  {!notif.read && (
                    <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-2" title="Unread" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <button
              onClick={() => {
                setIsOpen(false);
                setIsNotificationHistoryModalOpen(true);
              }}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 rounded-xl font-bold text-xs transition-colors shadow-2xs cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-gray-500" />
              <span>Notification History & Test Triggers</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
