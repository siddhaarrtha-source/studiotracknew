import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  CheckCircle2, 
  XCircle, 
  MessageSquare, 
  Package, 
  User, 
  Calendar, 
  AlertCircle,
  FileText
} from 'lucide-react';
import { EquipmentRequest } from '../../types';

interface ApprovalModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: EquipmentRequest | null;
  initialAction?: 'approve' | 'reject';
}

export const ApprovalModal: React.FC<ApprovalModalProps> = ({ 
  isOpen, 
  onClose, 
  request, 
  initialAction = 'approve' 
}) => {
  const { updateRequestStatus, equipmentList } = useApp();
  const [comment, setComment] = useState('');
  const [action, setAction] = useState<'approve' | 'reject'>(initialAction);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setAction(initialAction);
    setComment('');
  }, [initialAction, request, isOpen]);

  if (!isOpen || !request) return null;

  // Check matching equipment
  const matchingEquipment = equipmentList.find(
    (e) =>
      (request.equipmentId && e.id === request.equipmentId) ||
      e.name.toLowerCase().trim() === request.equipmentName.toLowerCase().trim() ||
      e.name.toLowerCase().includes(request.equipmentName.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const statusToSet = action === 'approve' ? 'approved' : 'rejected';
    await updateRequestStatus(request.id, statusToSet, comment.trim());

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden my-8">
        
        {/* Header */}
        <div className={`p-5 border-b flex items-center justify-between ${
          action === 'approve' ? 'bg-emerald-50/60 border-emerald-100' : 'bg-rose-50/60 border-rose-100'
        }`}>
          <div className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold ${
              action === 'approve' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
            }`}>
              {action === 'approve' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {action === 'approve' ? 'Approve Equipment Request' : 'Reject Equipment Request'}
              </h3>
              <p className="text-xs text-gray-500">
                Request #{request.requestCode} • {request.equipmentName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* Action Selector Toggle */}
          <div className="flex items-center p-1 bg-gray-100 rounded-xl font-bold text-xs">
            <button
              type="button"
              onClick={() => setAction('approve')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                action === 'approve' 
                  ? 'bg-emerald-600 text-white shadow-xs' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" /> Approve & Assign
            </button>

            <button
              type="button"
              onClick={() => setAction('reject')}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                action === 'reject' 
                  ? 'bg-rose-600 text-white shadow-xs' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <XCircle className="w-4 h-4" /> Reject Request
            </button>
          </div>

          {/* Request Details Summary Card */}
          <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200/80 space-y-2">
            <div className="flex items-center justify-between text-gray-900 font-bold text-xs border-b border-gray-200/60 pb-2">
              <span className="flex items-center gap-1.5 text-[#2563EB]">
                <Package className="w-4 h-4" /> {request.equipmentName}
              </span>
              <span className="text-gray-500 font-normal">#{request.requestCode}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-gray-600">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Requested By</span>
                <strong className="text-gray-900">{request.employeeName}</strong> ({request.department})
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Purpose</span>
                <strong className="text-gray-900">{request.purpose || request.projectName}</strong>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-gray-600 pt-1">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Required Date</span>
                <span className="font-semibold text-emerald-700">{request.requiredDate || request.startDate}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Expected Return</span>
                <span className="font-semibold text-indigo-700">{request.expectedReturnDate || request.endDate}</span>
              </div>
            </div>
          </div>

          {/* Approval Auto-Assignment Banner */}
          {action === 'approve' && (
            <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold">Automatic Inventory Update:</strong>
                <p className="text-[11px] text-blue-800 mt-0.5">
                  Approving this request will automatically update equipment status from{' '}
                  <span className="font-bold underline">Available</span> to <span className="font-bold underline">Assigned</span> to {request.employeeName} in Firestore.
                </p>
              </div>
            </div>
          )}

          {/* Comments Textarea */}
          <div>
            <label className="block font-bold text-gray-800 mb-1 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-blue-600" /> 
              Manager Review Comments {action === 'reject' ? '*' : '(Optional)'}
            </label>
            <textarea
              rows={3}
              required={action === 'reject'}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={
                action === 'approve' 
                  ? 'Add review comments, pickup instructions, or condition notes...' 
                  : 'Please specify the reason for declining this request (e.g. Item undergoing maintenance, required for another priority shoot)...'
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
            />
          </div>

          {/* Modal Footer */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
            >
              Cancel
            </button>
            
            <button
              type="submit"
              disabled={isSubmitting || (action === 'reject' && !comment.trim())}
              className={`flex items-center gap-1.5 px-5 py-2 text-white rounded-xl font-bold shadow-xs cursor-pointer transition-colors disabled:opacity-50 ${
                action === 'approve'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {action === 'approve' ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm Approval</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Confirm Rejection</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
