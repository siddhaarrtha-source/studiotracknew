import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import { Mail, Plus, Check, X, Clock, AlertCircle, Calendar, User, FileText, CheckCircle2, XCircle, Clock3, MessageSquare } from 'lucide-react';
import { RequestPriority, RequestStatus, EquipmentRequest } from '../../types';
import { ApprovalModal } from '../modals/ApprovalModal';

export const RequestsView: React.FC = () => {
  const { requests, updateRequestStatus, setIsNewRequestModalOpen } = useApp();
  const { isManager } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Modal State for Approval / Rejection with comments
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [selectedRequestForApproval, setSelectedRequestForApproval] = useState<EquipmentRequest | null>(null);
  const [approvalAction, setApprovalAction] = useState<'approve' | 'reject'>('approve');

  const handleOpenApproval = (req: EquipmentRequest, action: 'approve' | 'reject') => {
    setSelectedRequestForApproval(req);
    setApprovalAction(action);
    setApprovalModalOpen(true);
  };

  const filteredRequests = requests.filter((r) => {
    if (filterStatus === 'All') return true;
    return r.status === filterStatus;
  });

  const getPriorityBadge = (priority: RequestPriority) => {
    switch (priority) {
      case 'urgent':
        return <span className="px-2 py-0.5 bg-rose-100 text-rose-700 font-bold text-[10px] uppercase rounded-full">Urgent</span>;
      case 'high':
        return <span className="px-2 py-0.5 bg-amber-100 text-amber-800 font-bold text-[10px] uppercase rounded-full">High</span>;
      default:
        return <span className="px-2 py-0.5 bg-gray-100 text-gray-600 font-semibold text-[10px] uppercase rounded-full">Normal</span>;
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved' || r.status === 'fulfilled').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#2563EB]" />
              Equipment Requests Center
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-[#2563EB] border border-blue-200">
              {requests.length} Total
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Submit equipment loan requests with purpose and return dates. Managers review and approve requests real-time.
          </p>
        </div>

        <button
          onClick={() => setIsNewRequestModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Equipment Request</span>
        </button>
      </div>

      {/* Counter Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-amber-200 bg-amber-50/20 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-amber-700 flex items-center gap-1">
              <Clock3 className="w-3.5 h-3.5" /> Pending Approval
            </div>
            <div className="text-xl font-black text-amber-900 mt-0.5">{pendingCount} Requests</div>
            <div className="text-[11px] text-amber-700 font-medium mt-0.5">Awaiting manager decision</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            {pendingCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Approved
            </div>
            <div className="text-xl font-black text-emerald-900 mt-0.5">{approvedCount} Approved</div>
            <div className="text-[11px] text-emerald-700 font-medium mt-0.5">Ready for pickup or issued</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
            {approvedCount}
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-rose-700 flex items-center gap-1">
              <XCircle className="w-3.5 h-3.5" /> Rejected
            </div>
            <div className="text-xl font-black text-rose-900 mt-0.5">{rejectedCount} Rejected</div>
            <div className="text-[11px] text-rose-700 font-medium mt-0.5">Declined gear requests</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-800 flex items-center justify-center font-bold">
            {rejectedCount}
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-xl border border-gray-200 shadow-2xs overflow-x-auto text-xs font-semibold">
        {[
          { key: 'All', label: 'All Requests' },
          { key: 'pending', label: 'Pending' },
          { key: 'approved', label: 'Approved' },
          { key: 'rejected', label: 'Rejected' },
          { key: 'fulfilled', label: 'Fulfilled / Issued' }
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            className={`px-3.5 py-1.5 rounded-lg capitalize transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              filterStatus === tab.key ? 'bg-[#2563EB] text-white shadow-2xs' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-xs">
            No equipment requests found under status "{filterStatus}".
          </div>
        ) : (
          filteredRequests.map((req) => {
            const purposeText = req.purpose || req.projectName || 'General Shoot';
            const reqDateText = req.requiredDate || req.startDate || 'N/A';
            const expReturnDateText = req.expectedReturnDate || req.endDate || 'N/A';
            const remarksText = req.remarks || req.notes;

            return (
              <div
                key={req.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs hover:border-blue-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-3 flex-1">
                  {/* Status & Priority Row */}
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-mono text-xs font-bold text-[#2563EB] bg-blue-50 px-2.5 py-0.5 rounded-md border border-blue-100">
                      #{req.requestCode}
                    </span>
                    <Badge status={req.status} />
                    {getPriorityBadge(req.priority)}
                    <span className="text-[11px] text-gray-400 flex items-center gap-1 ml-auto sm:ml-0">
                      <Clock className="w-3 h-3 text-gray-400" /> Submitted {new Date(req.requestedAt).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Equipment & Purpose */}
                  <div>
                    <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                      <span>{req.equipmentName}</span>
                      <span className="text-xs font-normal text-gray-500">({req.category})</span>
                    </h3>
                    
                    <p className="text-xs text-gray-700 mt-1 font-medium flex items-center gap-1.5">
                      <span className="text-gray-400 font-bold uppercase text-[10px]">Purpose:</span>
                      <strong className="text-gray-900">{purposeText}</strong>
                    </p>
                  </div>

                  {/* Dates & Employee Meta */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-gray-600 bg-gray-50/70 p-3 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-blue-500 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-bold text-gray-400">Employee</div>
                        <div className="font-bold text-gray-900">{req.employeeName}</div>
                        <div className="text-[10px] text-gray-500">{req.department}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-bold text-gray-400">Required Date</div>
                        <div className="font-bold text-emerald-700">{reqDateText}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div>
                        <div className="text-[10px] uppercase font-bold text-gray-400">Expected Return</div>
                        <div className="font-bold text-indigo-700">{expReturnDateText}</div>
                      </div>
                    </div>
                  </div>

                  {/* Remarks & Manager Comments */}
                  {remarksText && (
                    <div className="p-2.5 bg-blue-50/40 rounded-xl border border-blue-100/80 text-xs text-gray-700 flex items-start gap-2">
                      <FileText className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-blue-900">Remarks: </span>
                        <span className="italic text-gray-800">"{remarksText}"</span>
                      </div>
                    </div>
                  )}

                  {req.managerComments && (
                    <div className="p-2.5 bg-amber-50/70 rounded-xl border border-amber-200/80 text-xs text-gray-800 flex items-start gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold text-amber-900">Manager Review Comments: </span>
                        <span className="italic text-gray-800">"{req.managerComments}"</span>
                        {req.reviewedBy && (
                          <span className="text-[10px] text-gray-500 block mt-0.5 font-medium">
                            — Reviewed by {req.reviewedBy}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Manager / Employee Status & Actions */}
                <div className="flex flex-col items-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100 shrink-0">
                  {req.status === 'pending' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenApproval(req, 'reject')}
                        className="flex items-center gap-1.5 px-3.5 py-2 border border-rose-200 bg-rose-50/50 hover:bg-rose-100 text-rose-700 rounded-xl font-bold text-xs transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                      <button
                        onClick={() => handleOpenApproval(req, 'approve')}
                        className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer"
                      >
                        <Check className="w-4 h-4" /> Approve Request
                      </button>
                    </div>
                  )}

                  {req.status === 'approved' && (
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Approved by Manager
                      </span>
                      <button
                        onClick={() => updateRequestStatus(req.id, 'fulfilled')}
                        className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold text-xs transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" /> Issue Equipment
                      </button>
                    </div>
                  )}

                  {req.status === 'fulfilled' && (
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" /> Fulfilled & Active Loan
                    </span>
                  )}

                  {req.status === 'rejected' && (
                    <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-200 flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" /> Request Rejected
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Approval & Rejection Modal */}
      <ApprovalModal
        isOpen={approvalModalOpen}
        onClose={() => setApprovalModalOpen(false)}
        request={selectedRequestForApproval}
        initialAction={approvalAction}
      />
    </div>
  );
};

