import React from 'react';
import { EquipmentStatus, RequestStatus, EquipmentCondition } from '../../types';

interface BadgeProps {
  type?: 'equipment' | 'request' | 'condition' | 'custom';
  status?: EquipmentStatus | RequestStatus | EquipmentCondition | string;
  label?: string;
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({ status, label, size = 'sm' }) => {
  const text = label || status || '';
  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs';

  let styleClasses = 'bg-gray-100 text-gray-700 border-gray-200';

  const lower = String(text).toLowerCase();

  if (['available', 'approved', 'excellent', 'cleared', 'active'].includes(lower)) {
    styleClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200/80 font-semibold';
  } else if (['assigned', 'out', 'fulfilled'].includes(lower)) {
    styleClasses = 'bg-blue-50 text-[#2563EB] border-blue-200/80 font-semibold';
  } else if (['pending', 'fair'].includes(lower)) {
    styleClasses = 'bg-amber-50 text-amber-700 border-amber-200/80 font-semibold';
  } else if (['maintenance', 'rejected', 'overdue', 'damaged', 'needs_maintenance', 'needs_repair'].includes(lower)) {
    styleClasses = 'bg-rose-50 text-rose-700 border-rose-200/80 font-semibold';
  } else if (['good', 'on_set'].includes(lower)) {
    styleClasses = 'bg-sky-50 text-sky-700 border-sky-200/80 font-semibold';
  }

  return (
    <span className={`inline-flex items-center rounded-full font-bold uppercase tracking-wider border ${sizeClasses} ${styleClasses}`}>
      {text.replace('_', ' ')}
    </span>
  );
};
