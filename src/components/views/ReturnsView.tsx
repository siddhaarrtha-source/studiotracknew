import React from 'react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { RotateCcw, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';

export const ReturnsView: React.FC = () => {
  const { returns, setIsProcessReturnModalOpen } = useApp();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-[#2563EB]" />
            Equipment Return & Inspection Log ({returns.length})
          </h2>
          <p className="text-xs text-gray-500 mt-1">Audit log of returned gear, physical inspection state, and service bay routing.</p>
        </div>

        <button
          onClick={() => setIsProcessReturnModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Process Return</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 text-[10px] uppercase text-gray-500 font-bold border-b border-gray-200">
              <tr>
                <th className="px-4 py-3.5">Return ID</th>
                <th className="px-4 py-3.5">Equipment Name</th>
                <th className="px-4 py-3.5">Returned By</th>
                <th className="px-4 py-3.5">Check-In Date</th>
                <th className="px-4 py-3.5">Condition</th>
                <th className="px-4 py-3.5">Inspection Status</th>
                <th className="px-4 py-3.5">Notes</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-gray-100">
              {returns.map((rt) => (
                <tr key={rt.id} className="hover:bg-blue-50/20 transition-colors">
                  <td className="px-4 py-3.5 font-mono font-bold text-xs text-[#2563EB]">
                    {rt.returnCode}
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="font-bold text-gray-900">{rt.equipmentName}</div>
                    <div className="text-[11px] font-mono text-gray-400">{rt.equipmentTag}</div>
                  </td>

                  <td className="px-4 py-3.5 font-semibold text-gray-800">
                    {rt.employeeName}
                  </td>

                  <td className="px-4 py-3.5 text-gray-600 font-medium">
                    {rt.returnDate}
                  </td>

                  <td className="px-4 py-3.5">
                    <Badge status={rt.conditionOnReturn} />
                  </td>

                  <td className="px-4 py-3.5">
                    {rt.status === 'cleared' ? (
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max">
                        <ShieldCheck className="w-3 h-3" /> Cleared
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 w-max">
                        <AlertCircle className="w-3 h-3" /> Repair Flagged
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3.5 text-gray-600 italic text-[11px] max-w-xs truncate">
                    {rt.notes || 'Normal check-in.'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
