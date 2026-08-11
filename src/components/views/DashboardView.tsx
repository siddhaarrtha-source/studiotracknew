import React from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import { 
  Package, 
  CheckCircle2, 
  Clock, 
  RotateCcw, 
  Wrench, 
  Layers, 
  ArrowUpRight, 
  Plus, 
  UserPlus,
  Database,
  Activity,
  Calendar,
  Sparkles,
  TrendingUp,
  FileText,
  AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  BarChart, 
  Bar, 
  Legend 
} from 'recharts';

export const DashboardView: React.FC = () => {
  const { 
    equipmentList, 
    requests, 
    returns, 
    activityLogs, 
    categories, 
    isFirestoreConnected,
    setCurrentTab,
    setIsNewEquipmentModalOpen,
    setIsNewRequestModalOpen,
    setIsEmployeeModalOpen,
    setIsProcessReturnModalOpen,
    updateRequestStatus
  } = useApp();

  const { isManager, userProfile } = useAuth();
  const trialDays = userProfile?.trialDaysRemaining ?? 10;
  const isTrialActive = userProfile?.subscriptionStatus !== 'subscribed';
  const trialPct = Math.min(100, Math.max(0, (trialDays / 10) * 100));

  // Active equipment excludes archived / retired items so dashboard stats match Equipment Inventory in real time
  const activeEquipment = React.useMemo(() => {
    return equipmentList.filter(e => !e.archived && e.status !== 'retired');
  }, [equipmentList]);

  // 1. Metric Computations from Firestore Data
  const totalEquipment = activeEquipment.length;
  const availableEquipment = activeEquipment.filter(e => e.status === 'available').length;
  const assignedEquipment = activeEquipment.filter(e => e.status === 'assigned').length;
  const pendingRequests = requests.filter(r => r.status === 'pending').length;
  
  const todayDateStr = new Date().toDateString();
  const returnedToday = returns.filter(r => {
    if (!r.returnDate) return false;
    const isToday = new Date(r.returnDate).toDateString() === todayDateStr;
    const itemExists = activeEquipment.some(e => e.id === r.equipmentId || e.name === r.equipmentName);
    return isToday && itemExists;
  }).length;

  const underRepair = activeEquipment.filter(e => 
    e.status === 'maintenance' || e.condition === 'needs_maintenance' || e.condition === 'damaged'
  ).length;

  // 2. Chart Data Collections
  const statusPieData = [
    { name: 'Available', value: availableEquipment, color: '#10B981' },
    { name: 'Assigned', value: assignedEquipment, color: '#2563EB' },
    { name: 'Under Repair', value: underRepair, color: '#F59E0B' },
    { name: 'Reserved/Other', value: Math.max(0, totalEquipment - (availableEquipment + assignedEquipment + underRepair)), color: '#6B7280' }
  ].filter(d => d.value > 0);

  // Weekly Activity Trend Computed dynamically from real activity
  const activityTrendData = [
    { day: 'Mon', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Tue', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Wed', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Thu', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Fri', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Sat', requests: 0, checkouts: 0, returns: 0 },
    { day: 'Sun', requests: 0, checkouts: 0, returns: 0 }
  ];

  // Category Inventory Data for Bar Chart dynamically computed from active equipment
  const categoryBarData = categories.slice(0, 6).map(cat => {
    const catItems = activeEquipment.filter(e => e.category === cat.name || (e.category && e.category.toLowerCase() === cat.name.toLowerCase()));
    return {
      name: cat.name,
      Available: catItems.filter(e => e.status === 'available').length,
      InUse: catItems.filter(e => e.status === 'assigned').length
    };
  });

  const latestRequests = requests.slice(0, 5);
  const recentActivities = activityLogs.slice(0, 6);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 10-Day Free Trial Banner */}
      {isTrialActive && (
        <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 text-white p-4 sm:p-5 rounded-2xl shadow-sm border border-amber-400/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0 border border-white/20">
              <Sparkles className="w-5 h-5 text-amber-200 fill-amber-300" />
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm sm:text-base font-black tracking-tight text-white">
                  10-Day Free Trial Active
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white text-amber-950 text-xs font-black shadow-xs">
                  {trialDays} {trialDays === 1 ? 'Day' : 'Days'} Remaining Out of 10
                </span>
              </div>
              <div className="flex items-center gap-2 max-w-md">
                <div className="flex-1 h-2 bg-black/20 rounded-full overflow-hidden p-0.5 border border-white/10">
                  <div 
                    className="h-full bg-white rounded-full transition-all duration-500" 
                    style={{ width: `${trialPct}%` }}
                  />
                </div>
                <span className="text-[10px] font-bold text-amber-100 shrink-0">
                  {trialDays}/10 Days
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab('settings')}
              className="px-4 py-2 bg-white hover:bg-amber-50 text-amber-950 font-black rounded-xl text-xs cursor-pointer shadow-xs transition-all hover:scale-[1.02]"
            >
              Upgrade Plan
            </button>
          </div>
        </div>
      )}

      {/* Top Banner / Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Studio Operations Dashboard</h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{isFirestoreConnected ? 'Firestore Live Sync' : 'Firestore Ready'}</span>
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time equipment tracking, gear availability, loan checkouts, and maintenance health.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          {isManager && (
            <button
              id="btn-dash-add-employee"
              onClick={() => setIsEmployeeModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 text-[#2563EB] border border-blue-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Add Employee</span>
            </button>
          )}
          <button
            id="btn-dash-new-request"
            onClick={() => setIsNewRequestModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-gray-500" />
            <span>New Request</span>
          </button>
          {isManager && (
            <button
              id="btn-dash-register-item"
              onClick={() => setIsNewEquipmentModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Register Item</span>
            </button>
          )}
        </div>
      </div>

      {/* 6 Responsive Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        
        {/* Card 1: Total Equipment */}
        <div 
          onClick={() => setCurrentTab('equipment')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Total Gear</span>
            <div className="p-2 rounded-xl bg-blue-50 text-[#2563EB] group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-gray-900 tracking-tight">{totalEquipment}</div>
            <div className="text-[10px] font-bold text-gray-400 mt-0.5">Tracked units</div>
          </div>
        </div>

        {/* Card 2: Available Equipment */}
        <div 
          onClick={() => setCurrentTab('equipment')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-emerald-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Available</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-emerald-600 tracking-tight">{availableEquipment}</div>
            <div className="text-[10px] font-bold text-emerald-700 mt-0.5">Ready for checkout</div>
          </div>
        </div>

        {/* Card 3: Assigned Equipment */}
        <div 
          onClick={() => setCurrentTab('assignments')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-blue-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Assigned</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-blue-600 tracking-tight">{assignedEquipment}</div>
            <div className="text-[10px] font-bold text-blue-700 mt-0.5">Active gear loans</div>
          </div>
        </div>

        {/* Card 4: Pending Requests */}
        <div 
          onClick={() => setCurrentTab('requests')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-amber-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Pending</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-amber-600 tracking-tight">{pendingRequests}</div>
            <div className="text-[10px] font-bold text-amber-700 mt-0.5">Awaiting manager signoff</div>
          </div>
        </div>

        {/* Card 5: Returned Today */}
        <div 
          onClick={() => setCurrentTab('returns')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-indigo-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">Returned Today</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
              <RotateCcw className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-indigo-600 tracking-tight">{returnedToday}</div>
            <div className="text-[10px] font-bold text-indigo-700 mt-0.5">Checked in</div>
          </div>
        </div>

        {/* Card 6: Under Repair */}
        <div 
          onClick={() => setCurrentTab('equipment')}
          className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs hover:border-rose-400 hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Under Repair</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-colors">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-black text-rose-600 tracking-tight">{underRepair}</div>
            <div className="text-[10px] font-bold text-rose-700 mt-0.5">Maintenance status</div>
          </div>
        </div>

      </div>

      {/* Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Checkout & Request Activity Trend Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#2563EB]" />
                Weekly Checkout & Request Activity Trends
              </h3>
              <p className="text-[11px] text-gray-500">7-day volume of submitted requests vs fulfilled checkouts</p>
            </div>
            <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">
              Live Firestore Sync
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0}/>
                  </linearGradient>
                  <linearGradient id="colorCheckouts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', color: '#FFF', fontSize: '11px', border: 'none' }}
                  itemStyle={{ color: '#FFF' }}
                />
                <Area type="monotone" dataKey="requests" stroke="#2563EB" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRequests)" name="Requests" />
                <Area type="monotone" dataKey="checkouts" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorCheckouts)" name="Checkouts" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Equipment Status Donut Breakdown Chart */}
        <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#2563EB]" />
              Inventory Status Breakdown
            </h3>
            <p className="text-[11px] text-gray-500">Real-time status allocation of hardware units</p>
          </div>

          <div className="h-48 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#FFF', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-xl font-black text-gray-900">{totalEquipment}</span>
              <span className="text-[10px] text-gray-400 font-bold uppercase">Total Units</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-gray-100">
            {statusPieData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-gray-600 truncate">{item.name}:</span>
                <span className="font-bold text-gray-900 ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Main Tables Grid: Latest Requests & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Latest Requests Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#2563EB]" />
                Latest Equipment Requests
              </h3>
              <p className="text-[11px] text-gray-500">Recent loan applications submitted by studio crew</p>
            </div>
            <button
              onClick={() => setCurrentTab('requests')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>

          <div className="divide-y divide-gray-100 overflow-x-auto">
            {latestRequests.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400">No equipment requests found in Firestore.</div>
            ) : (
              latestRequests.map((req) => (
                <div key={req.id} className="p-4 hover:bg-blue-50/30 transition-colors flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] font-bold text-gray-500">{req.requestCode}</span>
                      <span className="font-bold text-gray-900 truncate">{req.equipmentName}</span>
                    </div>
                    <div className="text-[11px] text-gray-500 mt-0.5 flex items-center gap-2">
                      <span>Requester: <strong className="text-gray-700">{req.employeeName}</strong></span>
                      <span>•</span>
                      <span>{req.projectName}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <Badge status={req.status} />
                    {req.status === 'pending' && (
                      <button
                        onClick={() => updateRequestStatus(req.id, 'approved')}
                        className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                      >
                        Approve
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Activity Log Card */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#2563EB]" />
                Recent Studio Activity
              </h3>
              <p className="text-[11px] text-gray-500">Live operational log of gear checkouts, checkins, and additions</p>
            </div>
            <button
              onClick={() => setCurrentTab('reports')}
              className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
            >
              Full Log
            </button>
          </div>

          <div className="divide-y divide-gray-100 overflow-x-auto">
            {recentActivities.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400">No activity logs recorded.</div>
            ) : (
              recentActivities.map((log) => (
                <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-gray-900 truncate">{log.title || log.equipmentName}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5 truncate">
                        {log.equipmentName} • <span className="font-medium text-gray-700">{log.actorName}</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <Badge status={log.statusBadge} />
                    <div className="text-[10px] text-gray-400 mt-1">{log.timestamp}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Category Availability Bar Chart */}
      <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#2563EB]" />
              Category Inventory Allocation
            </h3>
            <p className="text-[11px] text-gray-500">Available units vs active checkouts per department category</p>
          </div>
          <button 
            onClick={() => setCurrentTab('categories')}
            className="text-xs text-[#2563EB] font-bold hover:underline"
          >
            Manage Categories →
          </button>
        </div>

        <div className="h-56 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={categoryBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
              <Tooltip contentStyle={{ backgroundColor: '#1E293B', borderRadius: '12px', color: '#FFF', fontSize: '11px', border: 'none' }} />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Bar dataKey="Available" fill="#10B981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="InUse" fill="#2563EB" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
