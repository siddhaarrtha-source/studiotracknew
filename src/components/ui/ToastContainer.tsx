import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            p-4 rounded-xl shadow-lg border flex items-start gap-3 transition-all duration-200 bg-white
            ${toast.type === 'error' ? 'border-rose-200 bg-rose-50/30' : toast.type === 'info' ? 'border-blue-200 bg-blue-50/30' : 'border-emerald-200 bg-emerald-50/30'}
          `}
        >
          <div className="shrink-0 mt-0.5">
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 text-rose-600" />
            ) : toast.type === 'info' ? (
              <Info className="w-5 h-5 text-blue-600" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
          </div>

          <div className="flex-1">
            <h4 className="text-xs font-bold text-gray-900">{toast.title}</h4>
            <p className="text-xs text-gray-600 mt-0.5 leading-snug">{toast.message}</p>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-gray-600 p-0.5 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
