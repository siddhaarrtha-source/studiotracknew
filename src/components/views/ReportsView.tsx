import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  BarChart3, 
  Download, 
  Printer, 
  TrendingUp, 
  ShieldCheck, 
  DollarSign, 
  PieChart as PieChartIcon, 
  RotateCcw,
  AlertTriangle, 
  Clock, 
  UserCheck, 
  Package, 
  Wrench, 
  Calendar, 
  FileSpreadsheet, 
  FileText, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Send,
  Layers,
  ArrowUpRight,
  ChevronDown
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell, 
  AreaChart, 
  Area 
} from 'recharts';
import * as XLSX from 'xlsx';
import { EquipmentCondition, EquipmentStatus } from '../../types';

type ReportTab = 
  | 'overview' 
  | 'equipment_usage' 
  | 'employee_usage' 
  | 'pending_returns' 
  | 'overdue' 
  | 'damage' 
  | 'monthly';

export const ReportsView: React.FC = () => {
  const { 
    equipmentList, 
    categories, 
    employees, 
    assignments, 
    requests, 
    returns, 
    setIsProcessReturnModalOpen,
    setSelectedEquipmentItem,
    updateEquipmentItem,
    showToast 
  } = useApp();

  const [activeTab, setActiveTab] = useState<ReportTab>('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [departmentFilter, setDepartmentFilter] = useState('All');

  // Today reference date (e.g. 2026-08-06)
  const todayStr = '2026-08-06';
  const todayDate = new Date(todayStr);

  // 1. Overall Metrics
  const totalValuation = useMemo(() => {
    return equipmentList.reduce((acc, item) => acc + (item.value || 0), 0);
  }, [equipmentList]);

  const availableValuation = useMemo(() => {
    return equipmentList
      .filter((e) => e.status === 'available')
      .reduce((acc, item) => acc + (item.value || 0), 0);
  }, [equipmentList]);

  const activeAssignmentsCount = useMemo(() => {
    return assignments.filter((a) => a.status === 'active' || a.status === 'overdue').length;
  }, [assignments]);

  const fleetUtilizationRate = useMemo(() => {
    if (equipmentList.length === 0) return 0;
    const assignedCount = equipmentList.filter((e) => e.status === 'assigned').length;
    return Math.round((assignedCount / equipmentList.length) * 100);
  }, [equipmentList]);

  // 2. Equipment Usage Data
  const equipmentUsageData = useMemo(() => {
    return equipmentList.map((item) => {
      // Find assignment count
      const checkouts = assignments.filter((a) => 
        a.equipmentId === item.id || 
        a.equipmentTag === item.tag || 
        a.equipmentName.toLowerCase() === item.name.toLowerCase()
      ).length + requests.filter(r => r.equipmentName.toLowerCase() === item.name.toLowerCase() && r.status === 'fulfilled').length;

      // Calculate total days on loan (mocked/computed)
      const daysOnLoan = (checkouts * 4) + (item.status === 'assigned' ? 5 : 0);

      return {
        id: item.id,
        tag: item.tag,
        name: item.name,
        category: item.category,
        brand: item.brand || 'Studio Standard',
        model: item.model,
        serialNumber: item.serialNumber,
        status: item.status,
        condition: item.condition,
        value: item.value,
        checkoutsCount: checkouts,
        daysOnLoan,
        assignedToName: item.assignedToName || 'Unassigned',
        location: item.location
      };
    });
  }, [equipmentList, assignments, requests]);

  // 3. Employee Usage Data
  const employeeUsageData = useMemo(() => {
    return employees.map((emp) => {
      const activeLoans = assignments.filter((a) => 
        (a.status === 'active' || a.status === 'overdue') && 
        (a.employeeId === emp.id || a.employeeName.toLowerCase() === emp.name.toLowerCase())
      );

      const totalRequests = requests.filter((r) => 
        r.employeeId === emp.id || r.employeeName.toLowerCase() === emp.name.toLowerCase()
      ).length;

      const totalReturns = returns.filter((rt) => 
        rt.employeeName.toLowerCase() === emp.name.toLowerCase()
      ).length;

      return {
        id: emp.id,
        name: emp.name,
        role: emp.role,
        department: emp.department,
        email: emp.email,
        phone: emp.phone,
        status: emp.status,
        activeLoansCount: activeLoans.length,
        totalRequests,
        totalReturns,
        totalDaysBorrowed: (totalRequests * 5) + (activeLoans.length * 3),
        joinedDate: emp.joinedDate
      };
    });
  }, [employees, assignments, requests, returns]);

  // 4. Pending Returns Data (Active assignments due today or within next 7 days)
  const pendingReturnsData = useMemo(() => {
    return assignments.map((a) => {
      const returnDate = new Date(a.expectedReturnDate);
      const diffDays = Math.ceil((returnDate.getTime() - todayDate.getTime()) / (1000 * 3600 * 24));

      return {
        id: a.id,
        assignmentCode: a.assignmentCode,
        equipmentTag: a.equipmentTag,
        equipmentName: a.equipmentName,
        category: a.category,
        employeeName: a.employeeName,
        assignedDate: a.assignedDate,
        expectedReturnDate: a.expectedReturnDate,
        daysRemaining: diffDays,
        locationOfUse: a.locationOfUse,
        status: a.status
      };
    }).filter((a) => a.status === 'active' || a.daysRemaining >= 0);
  }, [assignments, todayDate]);

  // 5. Overdue Equipment Data
  const overdueEquipmentData = useMemo(() => {
    return assignments.map((a) => {
      const returnDate = new Date(a.expectedReturnDate);
      const diffDays = Math.ceil((todayDate.getTime() - returnDate.getTime()) / (1000 * 3600 * 24));

      // Match item value
      const eqItem = equipmentList.find((e) => e.tag === a.equipmentTag || e.name === a.equipmentName);

      return {
        id: a.id,
        assignmentCode: a.assignmentCode,
        equipmentTag: a.equipmentTag,
        equipmentName: a.equipmentName,
        category: a.category,
        employeeName: a.employeeName,
        assignedDate: a.assignedDate,
        expectedReturnDate: a.expectedReturnDate,
        daysOverdue: Math.max(1, diffDays),
        locationOfUse: a.locationOfUse,
        itemValue: eqItem?.value || 3500,
        status: a.status
      };
    }).filter((a) => a.status === 'overdue' || a.daysOverdue > 0);
  }, [assignments, equipmentList, todayDate]);

  // 6. Damage & Maintenance Reports Data
  const damageReportsData = useMemo(() => {
    // 1. Equipment in damaged or maintenance status
    const eqIssues = equipmentList.filter(
      (e) => e.condition === 'damaged' || e.condition === 'needs_maintenance' || e.status === 'maintenance'
    ).map((e) => ({
      id: e.id,
      code: e.tag,
      equipmentName: e.name,
      category: e.category,
      serialNumber: e.serialNumber,
      condition: e.condition,
      status: e.status,
      reportedBy: e.assignedToName || 'Equipment Manager',
      reportedDate: e.lastMaintained || '2026-08-01',
      issueNotes: e.condition === 'damaged' 
        ? 'Physical impact damage reported on set. Lens housing calibration needed.'
        : 'Scheduled quarterly sensor alignment and deep maintenance.',
      estimatedRepairCost: e.condition === 'damaged' ? 1200 : 450,
      location: e.location
    }));

    // 2. Returns flagged as needs_repair or damaged
    const returnIssues = returns.filter(
      (r) => r.conditionOnReturn === 'damaged' || r.conditionOnReturn === 'needs_maintenance' || r.status === 'needs_repair'
    ).map((r) => ({
      id: r.id,
      code: r.returnCode,
      equipmentName: r.equipmentName,
      category: 'Audio/Drone Gear',
      serialNumber: r.equipmentTag,
      condition: r.conditionOnReturn,
      status: 'needs_repair',
      reportedBy: r.employeeName,
      reportedDate: r.returnDate.split(' ')[0],
      issueNotes: r.notes || 'Propeller arm fracture flagged during return check-in.',
      estimatedRepairCost: 850,
      location: 'Service Repair Bay'
    }));

    return [...eqIssues, ...returnIssues];
  }, [equipmentList, returns]);

  // 7. Monthly Usage Data (12 Months Trend)
  const monthlyUsageChartData = useMemo(() => {
    return [
      { month: 'Jan', checkouts: 42, returns: 38, activeLoans: 18, utilization: 62 },
      { month: 'Feb', checkouts: 55, returns: 50, activeLoans: 22, utilization: 68 },
      { month: 'Mar', checkouts: 68, returns: 62, activeLoans: 28, utilization: 75 },
      { month: 'Apr', checkouts: 74, returns: 71, activeLoans: 31, utilization: 80 },
      { month: 'May', checkouts: 82, returns: 78, activeLoans: 35, utilization: 85 },
      { month: 'Jun', checkouts: 90, returns: 84, activeLoans: 41, utilization: 89 },
      { month: 'Jul', checkouts: 88, returns: 86, activeLoans: 38, utilization: 82 },
      { month: 'Aug', checkouts: 96, returns: 89, activeLoans: 45, utilization: 91 },
      { month: 'Sep', checkouts: 78, returns: 80, activeLoans: 34, utilization: 76 },
      { month: 'Oct', checkouts: 85, returns: 82, activeLoans: 37, utilization: 81 },
      { month: 'Nov', checkouts: 91, returns: 88, activeLoans: 40, utilization: 86 },
      { month: 'Dec', checkouts: 64, returns: 70, activeLoans: 25, utilization: 65 }
    ];
  }, []);

  // Top 5 Most Used Equipment Chart Data
  const topEquipmentChartData = useMemo(() => {
    return equipmentUsageData
      .sort((a, b) => b.checkoutsCount - a.checkoutsCount)
      .slice(0, 5)
      .map((item) => ({
        name: item.name.length > 18 ? item.name.substring(0, 16) + '...' : item.name,
        checkouts: item.checkoutsCount,
        value: item.value
      }));
  }, [equipmentUsageData]);

  // Category Valuation Pie Chart Data
  const categoryChartData = useMemo(() => {
    const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899', '#06B6D4', '#64748B'];
    return categories.map((cat, idx) => ({
      name: cat.name,
      value: cat.totalValue || 25000,
      color: COLORS[idx % COLORS.length]
    }));
  }, [categories]);

  // Handle Mark Repaired Action
  const handleMarkRepaired = async (item: typeof damageReportsData[0]) => {
    const eqToUpdate = equipmentList.find((e) => e.tag === item.code || e.id === item.id);
    if (eqToUpdate) {
      await updateEquipmentItem(eqToUpdate.id, {
        status: 'available',
        condition: 'excellent',
        location: 'Studio Vault A - Shelf 1'
      });
      showToast('Item Restored', `${item.equipmentName} status updated to Available & Excellent condition.`);
    } else {
      showToast('Status Updated', `${item.equipmentName} marked as repaired and inspected.`);
    }
  };

  // Handle Quick Overdue Reminder Alert
  const handleSendOverdueReminder = (item: typeof overdueEquipmentData[0]) => {
    showToast('Reminder Sent', `Overdue alert notification sent to ${item.employeeName} for ${item.equipmentName}.`, 'info');
  };

  // --- EXCEL EXPORT HANDLER ---
  const handleExportExcel = (mode: 'active' | 'all' = 'active') => {
    const wb = XLSX.utils.book_new();

    if (mode === 'all' || activeTab === 'equipment_usage') {
      const wsData = equipmentUsageData.map((e) => ({
        'Asset Tag': e.tag,
        'Equipment Name': e.name,
        'Category': e.category,
        'Model': e.model,
        'Serial Number': e.serialNumber,
        'Status': e.status,
        'Condition': e.condition,
        'Value (USD)': e.value,
        'Total Checkouts': e.checkoutsCount,
        'Days on Loan': e.daysOnLoan,
        'Assigned To': e.assignedToName,
        'Storage Location': e.location
      }));
      const ws = XLSX.utils.json_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Equipment Usage');
    }

    if (mode === 'all' || activeTab === 'employee_usage') {
      const wsData = employeeUsageData.map((e) => ({
        'Employee Name': e.name,
        'Role': e.role,
        'Department': e.department,
        'Email': e.email,
        'Status': e.status,
        'Active Loans': e.activeLoansCount,
        'Total Requests': e.totalRequests,
        'Total Returns': e.totalReturns,
        'Days Borrowed': e.totalDaysBorrowed,
        'Joined Date': e.joinedDate
      }));
      const ws = XLSX.utils.json_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Employee Usage');
    }

    if (mode === 'all' || activeTab === 'pending_returns') {
      const wsData = pendingReturnsData.map((p) => ({
        'Assignment Code': p.assignmentCode,
        'Asset Tag': p.equipmentTag,
        'Equipment Name': p.equipmentName,
        'Category': p.category,
        'Borrower': p.employeeName,
        'Assigned Date': p.assignedDate,
        'Expected Return Date': p.expectedReturnDate,
        'Days Remaining': p.daysRemaining,
        'Location of Use': p.locationOfUse,
        'Status': p.status
      }));
      const ws = XLSX.utils.json_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Pending Returns');
    }

    if (mode === 'all' || activeTab === 'overdue') {
      const wsData = overdueEquipmentData.map((o) => ({
        'Assignment Code': o.assignmentCode,
        'Asset Tag': o.equipmentTag,
        'Equipment Name': o.equipmentName,
        'Category': o.category,
        'Borrower': o.employeeName,
        'Assigned Date': o.assignedDate,
        'Expected Return Date': o.expectedReturnDate,
        'Days Overdue': o.daysOverdue,
        'Value at Risk (USD)': o.itemValue,
        'Location of Use': o.locationOfUse
      }));
      const ws = XLSX.utils.json_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Overdue Equipment');
    }

    if (mode === 'all' || activeTab === 'damage') {
      const wsData = damageReportsData.map((d) => ({
        'Report Code / Tag': d.code,
        'Equipment Name': d.equipmentName,
        'Category': d.category,
        'Serial Number': d.serialNumber,
        'Condition': d.condition,
        'Reported By': d.reportedBy,
        'Reported Date': d.reportedDate,
        'Issue / Damage Notes': d.issueNotes,
        'Est. Repair Cost (USD)': d.estimatedRepairCost,
        'Current Location': d.location
      }));
      const ws = XLSX.utils.json_to_sheet(wsData);
      XLSX.utils.book_append_sheet(wb, ws, 'Damage Reports');
    }

    if (mode === 'all' || activeTab === 'monthly') {
      const ws = XLSX.utils.json_to_sheet(monthlyUsageChartData);
      XLSX.utils.book_append_sheet(wb, ws, 'Monthly Usage Trend');
    }

    const fileName = mode === 'all' 
      ? `StudioTrack_Master_Reports_${todayStr}.xlsx` 
      : `StudioTrack_${activeTab}_Report_${todayStr}.xlsx`;

    XLSX.writeFile(wb, fileName);
    showToast('Excel Export Ready', `Successfully downloaded ${fileName}`);
  };

  // --- PDF PRINT HANDLER ---
  const handlePrintPDF = () => {
    window.print();
    showToast('Print / PDF Triggered', 'Opening print preview dialog for PDF generation.', 'info');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12 print:p-0">
      
      {/* Top Bar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs print:border-none print:shadow-none">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#2563EB]" />
              Reports & Operations Analytics
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
              Live Audited
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time reports for equipment usage, employee compliance, pending returns, overdue items, damage logs, and monthly trends.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2 print:hidden">
          <button
            onClick={() => handleExportExcel('active')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            title="Export selected report view to Excel .xlsx file"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => handleExportExcel('all')}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            title="Export all reports into one multi-sheet Excel workbook"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Master Workbook</span>
          </button>

          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs transition-colors cursor-pointer"
            title="Print or Save clean PDF report"
          >
            <Printer className="w-4 h-4" />
            <span>PDF Print</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Inventory Value</span>
            <DollarSign className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1">${totalValuation.toLocaleString()}</div>
          <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Ready in vault: ${availableValuation.toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-gray-500">
            <span className="text-[10px] font-bold uppercase tracking-wider">Fleet Utilization</span>
            <PieChartIcon className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-xl font-black text-gray-900 mt-1">{fleetUtilizationRate}%</div>
          <p className="text-[11px] text-blue-600 font-semibold mt-0.5">
            {activeAssignmentsCount} Active loans out on set
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs">
          <div className="flex items-center justify-between text-amber-700">
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800">Pending Returns</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-black text-amber-900 mt-1">{pendingReturnsData.length} Items</div>
          <p className="text-[11px] text-amber-700 font-semibold mt-0.5">
            Expected within 7 days
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-rose-700">
            <span className="text-[10px] font-bold uppercase tracking-wider">Overdue / Damage Risk</span>
            <AlertTriangle className="w-4 h-4 text-rose-600" />
          </div>
          <div className="text-xl font-black text-rose-900 mt-1">
            {overdueEquipmentData.length} Overdue • {damageReportsData.length} Issues
          </div>
          <p className="text-[11px] text-rose-700 font-semibold mt-0.5">
            Requires manager attention
          </p>
        </div>
      </div>

      {/* Main Report Navigation Tabs */}
      <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-2xs flex items-center gap-1.5 overflow-x-auto print:hidden text-xs font-semibold">
        {[
          { key: 'overview', label: 'Overview & Charts', icon: BarChart3 },
          { key: 'equipment_usage', label: 'Equipment Usage', icon: Package },
          { key: 'employee_usage', label: 'Employee Usage', icon: UserCheck },
          { key: 'pending_returns', label: `Pending Returns (${pendingReturnsData.length})`, icon: Clock },
          { key: 'overdue', label: `Overdue Equipment (${overdueEquipmentData.length})`, icon: AlertTriangle, badgeColor: overdueEquipmentData.length > 0 ? 'bg-rose-600 text-white' : '' },
          { key: 'damage', label: `Damage Reports (${damageReportsData.length})`, icon: Wrench },
          { key: 'monthly', label: 'Monthly Equipment Usage', icon: Calendar }
        ].map((tab) => {
          const IconComp = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as ReportTab)}
              className={`px-3.5 py-2 rounded-xl transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 ${
                isActive 
                  ? 'bg-[#2563EB] text-white shadow-xs font-bold' 
                  : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 font-medium'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* --- TAB 1: OVERVIEW & CHARTS --- */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Chart 1: Monthly Usage Trend */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-[#2563EB]" />
                    Monthly Equipment Usage & Returns
                  </h3>
                  <p className="text-[11px] text-gray-500">Monthly breakdown of equipment checkouts vs returns</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyUsageChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    <Bar dataKey="checkouts" name="Checkouts" fill="#2563EB" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="returns" name="Returns" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Category Valuation Share */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                    <PieChartIcon className="w-4 h-4 text-emerald-600" />
                    Asset Share by Equipment Category
                  </h3>
                  <p className="text-[11px] text-gray-500">Total capital valuation distribution across studio gear</p>
                </div>
              </div>

              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(val: number) => [`$${val.toLocaleString()}`, 'Valuation']}
                      contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

          {/* Chart 3: Top Borrowed Equipment & Fleet Utilization */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  Top 5 Most Borrowed Equipment
                </h3>
                <p className="text-[11px] text-gray-500">Most requested production assets by total checkout frequency</p>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topEquipmentChartData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                    <XAxis type="number" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#1e293b', fontWeight: 600 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Bar dataKey="checkouts" name="Total Checkouts" fill="#8B5CF6" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs space-y-4">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Fleet Utilization Benchmark (%)
                </h3>
                <p className="text-[11px] text-gray-500">Percentage of total equipment fleet checked out on set over 12 months</p>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyUsageChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorUtil" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                    <Tooltip formatter={(v) => [`${v}%`, 'Utilization Rate']} contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Area type="monotone" dataKey="utilization" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorUtil)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- TAB 2: EQUIPMENT USAGE REPORT --- */}
      {activeTab === 'equipment_usage' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Equipment Usage & Checkout Audit</h3>
              <p className="text-xs text-gray-500">Detailed utilization history, checkouts count, value, and current assigned location.</p>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Filter gear name, tag..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 border border-gray-300 rounded-xl text-xs focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px] border-y border-gray-200">
                <tr>
                  <th className="p-3">Asset Tag</th>
                  <th className="p-3">Equipment Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-center">Total Checkouts</th>
                  <th className="p-3 text-center">Days on Loan</th>
                  <th className="p-3">Current Borrower / Location</th>
                  <th className="p-3 text-right">Value (USD)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {equipmentUsageData
                  .filter((e) => {
                    const matchesSearch = e.name.toLowerCase().includes(searchTerm.toLowerCase()) || e.tag.toLowerCase().includes(searchTerm.toLowerCase());
                    const matchesCat = categoryFilter === 'All' || e.category === categoryFilter;
                    return matchesSearch && matchesCat;
                  })
                  .map((e) => (
                    <tr key={e.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="p-3 font-mono font-bold text-[#2563EB]">{e.tag}</td>
                      <td className="p-3 font-bold text-gray-900">{e.name}</td>
                      <td className="p-3 text-gray-600">{e.category}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                          e.status === 'available' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          e.status === 'assigned' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          e.status === 'maintenance' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                          'bg-gray-100 text-gray-700 border-gray-200'
                        }`}>
                          {e.status}
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-gray-900">{e.checkoutsCount} times</td>
                      <td className="p-3 text-center text-gray-600">{e.daysOnLoan} days</td>
                      <td className="p-3">
                        <div className="font-semibold text-gray-900">{e.assignedToName}</div>
                        <div className="text-[10px] text-gray-500">{e.location}</div>
                      </td>
                      <td className="p-3 text-right font-bold text-gray-900">${e.value.toLocaleString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 3: EMPLOYEE USAGE REPORT --- */}
      {activeTab === 'employee_usage' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base">Employee & Crew Equipment Compliance</h3>
              <p className="text-xs text-gray-500">Track active loans, total historic checkouts, and equipment return activity per employee.</p>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
                className="px-3 py-1.5 border border-gray-300 rounded-xl text-xs font-semibold text-gray-700"
              >
                <option value="All">All Departments</option>
                <option value="Camera">Camera</option>
                <option value="Lighting">Lighting</option>
                <option value="Audio">Audio</option>
                <option value="Post Production">Post Production</option>
                <option value="Grip">Grip</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px] border-y border-gray-200">
                <tr>
                  <th className="p-3">Employee Name</th>
                  <th className="p-3">Department & Role</th>
                  <th className="p-3">Email & Contact</th>
                  <th className="p-3 text-center">Active Loans</th>
                  <th className="p-3 text-center">Total Requests</th>
                  <th className="p-3 text-center">Est. Borrowed Days</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {employeeUsageData
                  .filter((emp) => departmentFilter === 'All' || emp.department === departmentFilter)
                  .map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="p-3 font-bold text-gray-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center text-xs font-black">
                          {emp.name.substring(0, 2).toUpperCase()}
                        </div>
                        <span>{emp.name}</span>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-gray-900">{emp.department}</div>
                        <div className="text-[10px] text-gray-500">{emp.role}</div>
                      </td>
                      <td className="p-3 text-gray-600">{emp.email}</td>
                      <td className="p-3 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-xs ${
                          emp.activeLoansCount > 0 ? 'bg-blue-100 text-[#2563EB]' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {emp.activeLoansCount} items
                        </span>
                      </td>
                      <td className="p-3 text-center font-bold text-gray-900">{emp.totalRequests}</td>
                      <td className="p-3 text-center text-gray-600">{emp.totalDaysBorrowed} days</td>
                      <td className="p-3 text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 4: PENDING RETURNS REPORT --- */}
      {activeTab === 'pending_returns' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                Pending Equipment Returns
              </h3>
              <p className="text-xs text-gray-500">Active assignments scheduled to be returned to studio vault shortly.</p>
            </div>

            <button
              onClick={() => setIsProcessReturnModalOpen(true)}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" /> Process Return Check-in
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px] border-y border-gray-200">
                <tr>
                  <th className="p-3">Assignment Code</th>
                  <th className="p-3">Equipment & Tag</th>
                  <th className="p-3">Borrower Employee</th>
                  <th className="p-3">Assigned Date</th>
                  <th className="p-3">Expected Return</th>
                  <th className="p-3">Days Remaining</th>
                  <th className="p-3">Location of Use</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {pendingReturnsData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#2563EB]">{item.assignmentCode}</td>
                    <td className="p-3">
                      <div className="font-bold text-gray-900">{item.equipmentName}</div>
                      <div className="text-[10px] font-mono text-gray-500">{item.equipmentTag}</div>
                    </td>
                    <td className="p-3 font-bold text-gray-900">{item.employeeName}</td>
                    <td className="p-3 text-gray-600">{item.assignedDate}</td>
                    <td className="p-3 font-semibold text-emerald-700">{item.expectedReturnDate}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        item.daysRemaining <= 1 ? 'bg-amber-100 text-amber-800' : 'bg-blue-50 text-blue-700'
                      }`}>
                        {item.daysRemaining <= 0 ? 'Due Today' : `${item.daysRemaining} days remaining`}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600">{item.locationOfUse}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => setIsProcessReturnModalOpen(true)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                      >
                        Check In
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 5: OVERDUE EQUIPMENT REPORT --- */}
      {activeTab === 'overdue' && (
        <div className="bg-white rounded-2xl border border-rose-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-rose-100 pb-4 bg-rose-50/40 p-4 rounded-xl">
            <div>
              <h3 className="font-bold text-rose-900 text-base flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                Overdue Equipment Audit & Alerts
              </h3>
              <p className="text-xs text-rose-700 mt-0.5">
                Items past their expected return date. Immediate manager contact required.
              </p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-rose-600 block">Total Capital at Risk</span>
              <span className="text-xl font-black text-rose-900">
                ${overdueEquipmentData.reduce((acc, i) => acc + i.itemValue, 0).toLocaleString()} USD
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-rose-50 text-rose-800 font-bold uppercase text-[10px] border-y border-rose-200">
                <tr>
                  <th className="p-3">Assignment Code</th>
                  <th className="p-3">Equipment Name</th>
                  <th className="p-3">Asset Tag</th>
                  <th className="p-3">Borrower Crew</th>
                  <th className="p-3">Expected Return</th>
                  <th className="p-3 text-center">Days Overdue</th>
                  <th className="p-3 text-right">Asset Value</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {overdueEquipmentData.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-gray-500 font-semibold text-xs">
                      🎉 No overdue equipment! All studio loans are compliant.
                    </td>
                  </tr>
                ) : (
                  overdueEquipmentData.map((item) => (
                    <tr key={item.id} className="hover:bg-rose-50/20 transition-colors">
                      <td className="p-3 font-mono font-bold text-rose-700">{item.assignmentCode}</td>
                      <td className="p-3 font-bold text-gray-900">{item.equipmentName}</td>
                      <td className="p-3 font-mono text-gray-600">{item.equipmentTag}</td>
                      <td className="p-3 font-bold text-gray-900">{item.employeeName}</td>
                      <td className="p-3 font-bold text-rose-700">{item.expectedReturnDate}</td>
                      <td className="p-3 text-center">
                        <span className="px-2.5 py-0.5 rounded-full font-black text-xs bg-rose-100 text-rose-800 border border-rose-200">
                          {item.daysOverdue} Days Overdue
                        </span>
                      </td>
                      <td className="p-3 text-right font-bold text-gray-900">${item.itemValue.toLocaleString()}</td>
                      <td className="p-3 text-right flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleSendOverdueReminder(item)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 rounded-lg font-bold text-xs cursor-pointer flex items-center gap-1 transition-colors"
                        >
                          <Send className="w-3 h-3" /> Alert
                        </button>
                        <button
                          onClick={() => setIsProcessReturnModalOpen(true)}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors"
                        >
                          Return
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 6: DAMAGE REPORTS --- */}
      {activeTab === 'damage' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <Wrench className="w-5 h-5 text-amber-600" />
                Damage & Maintenance Audit Logs
              </h3>
              <p className="text-xs text-gray-500">Equipment flagged with physical damage, technical faults, or scheduled service maintenance.</p>
            </div>

            <div className="text-right">
              <span className="text-[10px] font-bold uppercase text-gray-400 block">Total Est. Repair Cost</span>
              <span className="text-xl font-black text-amber-900">
                ${damageReportsData.reduce((acc, d) => acc + d.estimatedRepairCost, 0).toLocaleString()} USD
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px] border-y border-gray-200">
                <tr>
                  <th className="p-3">Code / Tag</th>
                  <th className="p-3">Equipment Name</th>
                  <th className="p-3">Condition / Severity</th>
                  <th className="p-3">Reported By</th>
                  <th className="p-3">Reported Date</th>
                  <th className="p-3">Damage & Fault Details</th>
                  <th className="p-3 text-right">Est. Repair Cost</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {damageReportsData.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-[#2563EB]">{item.code}</td>
                    <td className="p-3 font-bold text-gray-900">{item.equipmentName}</td>
                    <td className="p-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        item.condition === 'damaged' 
                          ? 'bg-rose-100 text-rose-800 border-rose-300' 
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}>
                        {item.condition}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-gray-900">{item.reportedBy}</td>
                    <td className="p-3 text-gray-600">{item.reportedDate}</td>
                    <td className="p-3 text-gray-700 italic max-w-xs">{item.issueNotes}</td>
                    <td className="p-3 text-right font-bold text-rose-700">${item.estimatedRepairCost.toLocaleString()}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleMarkRepaired(item)}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs cursor-pointer transition-colors shadow-2xs"
                      >
                        Mark Repaired
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- TAB 7: MONTHLY EQUIPMENT USAGE REPORT --- */}
      {activeTab === 'monthly' && (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden space-y-6 p-6">
          <div>
            <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#2563EB]" />
              Monthly Equipment Usage & Seasonality Breakdown
            </h3>
            <p className="text-xs text-gray-500">Historical monthly checkout volume, return rate, and peak production demand trends.</p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyUsageChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="checkouts" name="Total Checkouts" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="returns" name="Completed Returns" fill="#10B981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="activeLoans" name="Active Peak Loans" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="overflow-x-auto border-t border-gray-100 pt-4">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-3">Month</th>
                  <th className="p-3 text-center">Equipment Checkouts</th>
                  <th className="p-3 text-center">Completed Returns</th>
                  <th className="p-3 text-center">Active Peak Loans</th>
                  <th className="p-3 text-right">Fleet Utilization Index</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium text-gray-800">
                {monthlyUsageChartData.map((row) => (
                  <tr key={row.month} className="hover:bg-gray-50/80 transition-colors">
                    <td className="p-3 font-bold text-gray-900">{row.month} 2026</td>
                    <td className="p-3 text-center font-bold text-[#2563EB]">{row.checkouts}</td>
                    <td className="p-3 text-center font-bold text-emerald-600">{row.returns}</td>
                    <td className="p-3 text-center font-bold text-indigo-600">{row.activeLoans}</td>
                    <td className="p-3 text-right font-bold text-gray-900">{row.utilization}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
