import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, RotateCcw, CheckCircle2 } from 'lucide-react';
import { EquipmentCondition } from '../../types';

export const ProcessReturnModal: React.FC = () => {
  const { isProcessReturnModalOpen, setIsProcessReturnModalOpen, processReturnItem, equipmentList, employees } = useApp();

  const assignedEquipment = equipmentList.filter((e) => e.status === 'assigned');
  
  const [equipmentId, setEquipmentId] = useState(assignedEquipment[0]?.id || equipmentList[0]?.id || '');
  const [employeeName, setEmployeeName] = useState(employees[0]?.name || '');
  const [condition, setCondition] = useState<EquipmentCondition>('excellent');
  const [notes, setNotes] = useState('');

  if (!isProcessReturnModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!equipmentId) return;

    processReturnItem({
      equipmentId,
      condition,
      notes: notes || 'Check-in inspection passed.',
      employeeName
    });

    setIsProcessReturnModalOpen(false);
    setNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">Process Equipment Return</h3>
              <p className="text-xs text-gray-500">Check in gear and record return inspection condition</p>
            </div>
          </div>
          <button
            onClick={() => setIsProcessReturnModalOpen(false)}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-700 mb-1">Select Checked-Out Equipment *</label>
            <select
              value={equipmentId}
              onChange={(e) => {
                setEquipmentId(e.target.value);
                const selected = equipmentList.find((eq) => eq.id === e.target.value);
                if (selected?.assignedToName) {
                  setEmployeeName(selected.assignedToName);
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium"
            >
              {equipmentList.map((eq) => (
                <option key={eq.id} value={eq.id}>
                  {eq.name} ({eq.tag}) {eq.assignedToName ? `- Assigned to ${eq.assignedToName}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Returned By (Crew Member)</label>
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              placeholder="e.g. Crew Member Name"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Return Inspection Condition</label>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value as EquipmentCondition)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-semibold"
            >
              <option value="excellent">Excellent (Clean & fully operational)</option>
              <option value="good">Good (Normal wear, fully working)</option>
              <option value="fair">Fair (Minor scuffs / needs cleaning)</option>
              <option value="needs_maintenance">Needs Maintenance (Send to Service Bay)</option>
              <option value="damaged">Damaged / Missing Parts (Flag for Repair)</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-gray-700 mb-1">Inspection Notes & Accessories Log</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Confirm cables, cases, memory cards, or flag any issues..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs"
            />
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setIsProcessReturnModalOpen(false)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Complete Check-In</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
