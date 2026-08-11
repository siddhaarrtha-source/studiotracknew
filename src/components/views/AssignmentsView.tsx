import React from 'react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Link2, AlertTriangle, Calendar, UserCheck, MapPin, RefreshCw, BellRing } from 'lucide-react';

export const AssignmentsView: React.FC = () => {
  const { assignments, setIsProcessReturnModalOpen, sendReturnReminder } = useApp();

  const activeAssignments = assignments.filter((a) => a.status !== 'returned');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Link2 className="w-5 h-5 text-[#2563EB]" />
            Active Equipment Assignments ({activeAssignments.length})
          </h2>
          <p className="text-xs text-gray-500 mt-1">Live tracking of active gear loans, expected return dates, and set locations.</p>
        </div>

        <button
          onClick={() => setIsProcessReturnModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Check In Gear</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-[10px] uppercase text-gray-500 font-bold border-b border-gray-200">
              <tr>
                <th className="px-4 py-3.5">Code</th>
                <th className="px-4 py-3.5">Equipment Name</th>
                <th className="px-4 py-3.5">Assigned To</th>
                <th className="px-4 py-3.5">Assigned Date</th>
                <th className="px-4 py-3.5">Expected Return</th>
                <th className="px-4 py-3.5">Shoot Location</th>
                <th className="px-4 py-3.5">Loan Status</th>
                <th className="px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-gray-100">
              {activeAssignments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-gray-400">
                    No active gear assignments currently out on set.
                  </td>
                </tr>
              ) : (
                activeAssignments.map((as) => (
                  <tr key={as.id} className="hover:bg-blue-50/20 transition-colors">
                    <td className="px-4 py-3.5 font-mono font-bold text-xs text-[#2563EB]">
                      {as.assignmentCode}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-bold text-gray-900">{as.equipmentName}</div>
                      <div className="text-[11px] font-mono text-gray-400">Tag: {as.equipmentTag}</div>
                    </td>

                    <td className="px-4 py-3.5 font-semibold text-gray-800">
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" />
                        {as.employeeName}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-gray-600 font-medium">
                      {as.assignedDate}
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 font-bold text-gray-900">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        {as.expectedReturnDate}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 text-gray-600 font-medium">
                      <div className="flex items-center gap-1 text-[11px]">
                        <MapPin className="w-3 h-3 text-gray-400" />
                        {as.locationOfUse}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      {as.status === 'overdue' ? (
                        <span className="px-2.5 py-1 bg-rose-100 text-rose-700 font-bold text-[10px] uppercase rounded-full flex items-center gap-1 w-max">
                          <AlertTriangle className="w-3 h-3" /> Overdue
                        </span>
                      ) : (
                        <Badge status="assigned" label="Active Loan" />
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => sendReturnReminder(as.id)}
                          className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1"
                          title={`Send return reminder notification to ${as.employeeName}`}
                        >
                          <BellRing className="w-3 h-3" />
                          <span className="hidden md:inline">Remind</span>
                        </button>

                        <button
                          onClick={() => setIsProcessReturnModalOpen(true)}
                          className="px-3 py-1 bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                        >
                          Return
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
