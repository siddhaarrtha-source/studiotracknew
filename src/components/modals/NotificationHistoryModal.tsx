import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { 
  X, 
  Bell, 
  Search, 
  Filter, 
  CheckCheck, 
  Trash2, 
  FileText, 
  RotateCcw, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Sparkles, 
  Send,
  ExternalLink,
  ShieldCheck,
  UserCheck
} from 'lucide-react';
import { NotificationType, NotificationTarget, PageTab } from '../../types';

export const NotificationHistoryModal: React.FC = () => {
  const { 
    notifications, 
    isNotificationHistoryModalOpen, 
    setIsNotificationHistoryModalOpen,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications,
    deleteNotification,
    addNotification,
    setCurrentTab,
    showToast
  } = useApp();

  const { isStudioManager, role } = useAuth();

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'manager' | 'employee'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [showTriggerPanel, setShowTriggerPanel] = useState(true);

  if (!isNotificationHistoryModalOpen) return null;

  // Filtered Notifications
  const filteredNotifications = notifications.filter((notif) => {
    // Role filter
    if (roleFilter === 'manager' && notif.targetRole !== 'manager' && notif.targetRole !== 'all') return false;
    if (roleFilter === 'employee' && notif.targetRole !== 'employee' && notif.targetRole !== 'all') return false;

    // Type filter
    if (typeFilter !== 'all' && notif.type !== typeFilter) return false;

    // Read status filter
    if (statusFilter === 'unread' && notif.read) return false;
    if (statusFilter === 'read' && !notif.read) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = notif.title.toLowerCase().includes(q);
      const matchMsg = notif.message.toLowerCase().includes(q);
      const matchId = notif.relatedId?.toLowerCase().includes(q);
      const matchRecipient = notif.recipientName?.toLowerCase().includes(q);
      return matchTitle || matchMsg || matchId || matchRecipient;
    }

    return true;
  });

  const unreadTotal = notifications.filter(n => !n.read).length;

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

  const getNotificationTypeLabel = (type: NotificationType) => {
    switch (type) {
      case 'new_request': return 'New Request (Manager)';
      case 'return_submitted': return 'Return Submitted (Manager)';
      case 'damage_report': return 'Damage Report (Manager)';
      case 'request_approved': return 'Approved (Employee)';
      case 'request_rejected': return 'Rejected (Employee)';
      case 'return_reminder': return 'Return Reminder (Employee)';
      default: return type;
    }
  };

  // Quick Test Trigger Helpers
  const triggerTestNotification = async (type: NotificationType) => {
    const timestamp = 'Just now';
    switch (type) {
      case 'new_request':
        await addNotification({
          type: 'new_request',
          targetRole: 'manager',
          recipientName: 'Studio Manager',
          title: 'New Equipment Request',
          message: 'Alex Rivera requested ARRI SkyPanel S60-C (LGT-001) for Commercial Shoot.',
          linkTab: 'requests',
          relatedId: 'REQ-4090',
          severity: 'info'
        });
        showToast('Notification Sent', 'Created test "New Request" notification for Studio Manager.');
        break;

      case 'return_submitted':
        await addNotification({
          type: 'return_submitted',
          targetRole: 'manager',
          recipientName: 'Studio Manager',
          title: 'Equipment Return Checked In',
          message: 'Marcus Vance checked in Canon C300 Mark III (CAM-004) - Return RT-3011.',
          linkTab: 'returns',
          relatedId: 'RT-3011',
          severity: 'success'
        });
        showToast('Notification Sent', 'Created test "Return Submitted" notification for Studio Manager.');
        break;

      case 'damage_report':
        await addNotification({
          type: 'damage_report',
          targetRole: 'manager',
          recipientName: 'Studio Manager',
          title: '⚠️ Equipment Damage Report',
          message: 'Faulty SDI output & scratched front lens element detected on Sony FX6 (CAM-002).',
          linkTab: 'reports',
          relatedId: 'CAM-002',
          severity: 'error'
        });
        showToast('Notification Sent', 'Created test "Damage Report" notification for Studio Manager.', 'error');
        break;

      case 'request_approved':
        await addNotification({
          type: 'request_approved',
          targetRole: 'employee',
          recipientName: 'Marcus Vance',
          title: 'Request Approved 🎉',
          message: 'Your request REQ-3081 for RED V-Raptor 8K VV has been approved by management.',
          linkTab: 'requests',
          relatedId: 'REQ-3081',
          severity: 'success'
        });
        showToast('Notification Sent', 'Created test "Approved" notification for Employee.');
        break;

      case 'request_rejected':
        await addNotification({
          type: 'request_rejected',
          targetRole: 'employee',
          recipientName: 'Elena Rossi',
          title: 'Request Declined',
          message: 'Your request REQ-3084 for Sound Devices 888 was declined: Reserved for Studio Production.',
          linkTab: 'requests',
          relatedId: 'REQ-3084',
          severity: 'warning'
        });
        showToast('Notification Sent', 'Created test "Rejected" notification for Employee.');
        break;

      case 'return_reminder':
        await addNotification({
          type: 'return_reminder',
          targetRole: 'employee',
          recipientName: 'Crew Member',
          title: '⏰ Equipment Return Reminder',
          message: 'Reminder: Wireless Follow Focus Kit (ACC-002) is scheduled for return by 5:00 PM today.',
          linkTab: 'assignments',
          relatedId: 'AS-4010',
          severity: 'info'
        });
        showToast('Notification Sent', 'Created test "Return Reminder" notification for Employee.');
        break;
    }
  };

  const handleNavigateToTab = (notifId: string, linkTab?: PageTab) => {
    markNotificationAsRead(notifId);
    if (linkTab) {
      setCurrentTab(linkTab);
    }
    setIsNotificationHistoryModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-xs p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 border-b border-gray-200 bg-gray-50/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-[#2563EB] rounded-2xl shadow-2xs">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                Notification History System
                {unreadTotal > 0 && (
                  <span className="bg-amber-500 text-white text-xs px-2.5 py-0.5 rounded-full font-extrabold">
                    {unreadTotal} Unread
                  </span>
                )}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Audit logs, Manager Alerts, Employee Notifications, & Test Generators
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => markAllNotificationsAsRead()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
            >
              <CheckCheck className="w-4 h-4" />
              <span className="hidden sm:inline">Mark All Read</span>
            </button>

            <button
              onClick={() => clearNotifications()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-colors cursor-pointer"
              title="Clear all notification logs"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">Clear History</span>
            </button>

            <button
              onClick={() => setIsNotificationHistoryModalOpen(false)}
              className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Test Notification Generator Panel */}
        <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-4 border-b border-blue-100 shrink-0">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <h3 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">
                Interactive Notification Tester
              </h3>
              <span className="text-[10px] text-gray-500 font-medium">
                (Click any button to send instant notification)
              </span>
            </div>
            <button
              onClick={() => setShowTriggerPanel(!showTriggerPanel)}
              className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
            >
              {showTriggerPanel ? 'Hide Generator' : 'Show Generator'}
            </button>
          </div>

          {showTriggerPanel && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
              {/* Manager Triggers */}
              <button
                onClick={() => triggerTestNotification('new_request')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-blue-600 hover:text-white border border-blue-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <FileText className="w-3.5 h-3.5 text-blue-600 group-hover:text-white" />
                <span className="truncate">New Request</span>
              </button>

              <button
                onClick={() => triggerTestNotification('return_submitted')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <RotateCcw className="w-3.5 h-3.5 text-emerald-600 group-hover:text-white" />
                <span className="truncate">Return Submitted</span>
              </button>

              <button
                onClick={() => triggerTestNotification('damage_report')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-rose-600 hover:text-white border border-rose-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600 group-hover:text-white" />
                <span className="truncate">Damage Report</span>
              </button>

              {/* Employee Triggers */}
              <button
                onClick={() => triggerTestNotification('request_approved')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-emerald-600 hover:text-white border border-emerald-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 group-hover:text-white" />
                <span className="truncate">Approved</span>
              </button>

              <button
                onClick={() => triggerTestNotification('request_rejected')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-amber-600 hover:text-white border border-amber-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <XCircle className="w-3.5 h-3.5 text-amber-600 group-hover:text-white" />
                <span className="truncate">Rejected</span>
              </button>

              <button
                onClick={() => triggerTestNotification('return_reminder')}
                className="flex items-center justify-center gap-1.5 p-2 bg-white hover:bg-purple-600 hover:text-white border border-purple-200 rounded-xl text-gray-800 text-[11px] font-bold transition-all shadow-2xs cursor-pointer group"
              >
                <Clock className="w-3.5 h-3.5 text-purple-600 group-hover:text-white" />
                <span className="truncate">Return Reminder</span>
              </button>
            </div>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-4 border-b border-gray-100 bg-white flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <div className="relative w-full sm:flex-1">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search notifications by keyword, gear name, or code..."
              className="w-full pl-9 pr-4 py-2 bg-gray-100 border-none rounded-xl text-xs text-gray-900 focus:ring-2 focus:ring-[#2563EB] focus:bg-white transition-all placeholder-gray-400"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto text-xs">
            {/* Target Role Selector */}
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as any)}
              className="bg-gray-100 border-none rounded-xl px-3 py-2 font-semibold text-gray-700 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="manager">Manager Alerts</option>
              <option value="employee">Employee Updates</option>
            </select>

            {/* Notification Type Selector */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-gray-100 border-none rounded-xl px-3 py-2 font-semibold text-gray-700 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Types</option>
              <option value="new_request">New Request</option>
              <option value="return_submitted">Return Submitted</option>
              <option value="damage_report">Damage Report</option>
              <option value="request_approved">Approved</option>
              <option value="request_rejected">Rejected</option>
              <option value="return_reminder">Return Reminder</option>
            </select>

            {/* Read/Unread Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-gray-100 border-none rounded-xl px-3 py-2 font-semibold text-gray-700 text-xs focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="unread">Unread Only</option>
              <option value="read">Read Only</option>
            </select>
          </div>
        </div>

        {/* Notifications History List */}
        <div className="flex-1 overflow-y-auto p-4 divide-y divide-gray-100 space-y-2">
          {filteredNotifications.length === 0 ? (
            <div className="py-16 text-center">
              <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <h3 className="text-sm font-bold text-gray-800">No Notifications Found</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                No notification records match your search or filter options.
              </p>
            </div>
          ) : (
            filteredNotifications.map((notif) => (
              <div
                key={notif.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  notif.read 
                    ? 'bg-white border-gray-200/80 hover:border-gray-300' 
                    : 'bg-blue-50/50 border-blue-200 hover:border-blue-300 shadow-2xs'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div className="p-2.5 rounded-2xl bg-white border border-gray-200 shadow-2xs shrink-0 mt-0.5">
                    {getNotificationIcon(notif.type)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className={`text-sm ${notif.read ? 'font-semibold text-gray-800' : 'font-extrabold text-gray-900'}`}>
                        {notif.title}
                      </h4>

                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        notif.targetRole === 'manager' 
                          ? 'bg-blue-50 border-blue-200 text-blue-700'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      }`}>
                        {notif.targetRole === 'manager' ? 'Notify Manager' : 'Notify Employee'}
                      </span>

                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" title="Unread" />
                      )}
                    </div>

                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                      {notif.message}
                    </p>

                    <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
                      <span>{notif.timestamp}</span>
                      <span>•</span>
                      <span className="font-medium text-gray-500">
                        {getNotificationTypeLabel(notif.type)}
                      </span>
                      {notif.relatedId && (
                        <>
                          <span>•</span>
                          <span className="font-mono bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded">
                            #{notif.relatedId}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {notif.linkTab && (
                    <button
                      onClick={() => handleNavigateToTab(notif.id, notif.linkTab)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-2xs transition-colors cursor-pointer"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!notif.read && (
                    <button
                      onClick={() => markNotificationAsRead(notif.id)}
                      className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                      title="Mark as Read"
                    >
                      <CheckCheck className="w-4 h-4" />
                    </button>
                  )}

                  <button
                    onClick={() => deleteNotification(notif.id)}
                    className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Notification"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500 shrink-0">
          <div>
            Total <span className="font-bold text-gray-900">{notifications.length}</span> logged notifications
          </div>
          <button
            onClick={() => setIsNotificationHistoryModalOpen(false)}
            className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
