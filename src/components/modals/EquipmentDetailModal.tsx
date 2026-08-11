import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Wrench, 
  Shield, 
  Calendar, 
  MapPin, 
  DollarSign, 
  UserCheck, 
  Tag, 
  Cpu, 
  QrCode, 
  Edit3, 
  Archive, 
  Trash2,
  Clock,
  Layers,
  Award
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';

export const EquipmentDetailModal: React.FC = () => {
  const { 
    selectedEquipmentItem, 
    setSelectedEquipmentItem, 
    setEditingEquipmentItem,
    setIsNewEquipmentModalOpen,
    setQrModalItem,
    archiveEquipmentItem,
    deleteEquipmentItem,
    setIsProcessReturnModalOpen 
  } = useApp();
  
  const { isManager } = useAuth();

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  if (!selectedEquipmentItem) return null;

  const handleEdit = () => {
    setEditingEquipmentItem(selectedEquipmentItem);
    setIsNewEquipmentModalOpen(true);
    setSelectedEquipmentItem(null);
  };

  const handleArchive = async () => {
    const isArchiving = !selectedEquipmentItem.archived && selectedEquipmentItem.status !== 'retired';
    await archiveEquipmentItem(selectedEquipmentItem.id, isArchiving);
    setSelectedEquipmentItem(null);
  };

  const handleDelete = async () => {
    if (!isConfirmingDelete) {
      setIsConfirmingDelete(true);
      return;
    }
    const targetId = selectedEquipmentItem.id;
    setSelectedEquipmentItem(null);
    setIsConfirmingDelete(false);
    await deleteEquipmentItem(targetId);
  };

  const handleOpenQR = () => {
    setQrModalItem(selectedEquipmentItem);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-2xl w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 bg-blue-100 text-[#2563EB] rounded-md font-mono text-xs font-bold">
              {selectedEquipmentItem.tag}
            </span>
            <div>
              <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
                <span>{selectedEquipmentItem.name}</span>
                {selectedEquipmentItem.archived && (
                  <span className="text-[10px] bg-gray-200 text-gray-700 font-bold px-2 py-0.5 rounded-full">
                    Archived
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-500">
                {selectedEquipmentItem.brand ? `${selectedEquipmentItem.brand} • ` : ''}
                {selectedEquipmentItem.category} • Model: {selectedEquipmentItem.model}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setSelectedEquipmentItem(null)}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs max-h-[75vh] overflow-y-auto">
          {/* Main Photo & Specs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 relative group">
              <img
                src={selectedEquipmentItem.imageUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&auto=format&fit=crop&q=80'}
                alt={selectedEquipmentItem.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <Badge status={selectedEquipmentItem.status} />
              </div>
              <button
                onClick={handleOpenQR}
                className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs hover:bg-white text-gray-800 px-3 py-1.5 rounded-xl font-bold shadow-xs flex items-center gap-1.5 border border-gray-200 cursor-pointer text-xs"
              >
                <QrCode className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>QR Code</span>
              </button>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4 text-gray-400" /> Condition
                </span>
                <Badge status={selectedEquipmentItem.condition} />
              </div>

              <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gray-400" /> Storage Location
                </span>
                <span className="font-bold text-gray-900">{selectedEquipmentItem.location}</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-gray-400" /> Purchase Cost
                </span>
                <span className="font-bold text-gray-900 font-mono">${selectedEquipmentItem.value.toLocaleString()} USD</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl border border-gray-100">
                <span className="text-gray-500 font-medium flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-gray-400" /> Currently Assigned
                </span>
                <span className="font-bold text-gray-900">
                  {selectedEquipmentItem.assignedToName || 'Unassigned (In Vault)'}
                </span>
              </div>
            </div>
          </div>

          {/* Asset Metadata Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="text-[10px] text-gray-400 uppercase font-extrabold flex items-center gap-1">
                <Tag className="w-3 h-3 text-blue-500" /> Asset Tag
              </div>
              <div className="font-mono font-bold text-gray-900 mt-1 text-xs">{selectedEquipmentItem.tag}</div>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="text-[10px] text-gray-400 uppercase font-extrabold flex items-center gap-1">
                <Award className="w-3 h-3 text-emerald-500" /> Serial Number
              </div>
              <div className="font-mono font-bold text-gray-900 mt-1 text-xs">{selectedEquipmentItem.serialNumber}</div>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="text-[10px] text-gray-400 uppercase font-extrabold flex items-center gap-1">
                <Calendar className="w-3 h-3 text-indigo-500" /> Purchase Date
              </div>
              <div className="font-bold text-gray-900 mt-1 text-xs">{selectedEquipmentItem.purchaseDate || 'N/A'}</div>
            </div>

            <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
              <div className="text-[10px] text-gray-400 uppercase font-extrabold flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500" /> Warranty Expiry
              </div>
              <div className="font-bold text-gray-900 mt-1 text-xs">{selectedEquipmentItem.warrantyExpiry || 'N/A'}</div>
            </div>
          </div>

          {/* Specs if present */}
          {selectedEquipmentItem.specs && (
            <div>
              <h4 className="font-bold text-gray-900 mb-2 flex items-center gap-2 text-xs">
                <Cpu className="w-4 h-4 text-[#2563EB]" /> Technical Specifications
              </h4>
              <div className="grid grid-cols-2 gap-2 bg-gray-50 p-3 rounded-xl border border-gray-200">
                {Object.entries(selectedEquipmentItem.specs).map(([key, val]) => (
                  <div key={key} className="p-2 bg-white rounded-lg border border-gray-100">
                    <div className="text-[10px] text-gray-400 uppercase font-bold">{key}</div>
                    <div className="font-semibold text-gray-800 text-xs mt-0.5">{val}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Manager Action Toolbar Footer */}
        <div className="p-4 bg-gray-50 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setSelectedEquipmentItem(null)}
            className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer"
          >
            Close
          </button>
          
          <div className="flex items-center gap-2">
            {isManager && (
              <>
                <button
                  onClick={handleEdit}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={handleArchive}
                  className="flex items-center gap-1.5 px-3.5 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-800 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Archive className="w-3.5 h-3.5 text-amber-600" />
                  <span>{selectedEquipmentItem.archived ? 'Unarchive' : 'Archive'}</span>
                </button>

                <button
                  onClick={handleDelete}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                    isConfirmingDelete
                      ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs'
                      : 'bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-700'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isConfirmingDelete ? 'Click to Confirm Delete' : 'Delete'}</span>
                </button>
              </>
            )}

            {selectedEquipmentItem.status === 'assigned' && (
              <button
                onClick={() => {
                  setSelectedEquipmentItem(null);
                  setIsProcessReturnModalOpen(true);
                }}
                className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
              >
                Process Return
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
