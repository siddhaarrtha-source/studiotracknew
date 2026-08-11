import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  Folder, 
  Camera, 
  Disc, 
  Sun, 
  Mic, 
  Layers, 
  Plane, 
  Zap, 
  HardDrive, 
  Tv, 
  Laptop, 
  Film, 
  Box, 
  Wrench,
  Check,
  RefreshCw,
  Tag,
  UserCheck
} from 'lucide-react';
import { Category } from '../../types';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  categoryToEdit: Category | null;
}

const AVAILABLE_ICONS = [
  { name: 'Camera', icon: Camera, label: 'Camera / Bodies' },
  { name: 'Disc', icon: Disc, label: 'Lens / Optics' },
  { name: 'Layers', icon: Layers, label: 'Tripod / Support' },
  { name: 'Mic', icon: Mic, label: 'Microphone / Audio' },
  { name: 'Plane', icon: Plane, label: 'Drone / Aerial' },
  { name: 'Sun', icon: Sun, label: 'Light / Modifiers' },
  { name: 'Zap', icon: Zap, label: 'Battery / Power' },
  { name: 'HardDrive', icon: HardDrive, label: 'Memory Card / Media' },
  { name: 'Tv', icon: Tv, label: 'Monitor / Wireless' },
  { name: 'Laptop', icon: Laptop, label: 'Workstation / DIT' },
  { name: 'Film', icon: Film, label: 'Film / Rig' },
  { name: 'Box', icon: Box, label: 'Cases / Storage' },
  { name: 'Wrench', icon: Wrench, label: 'Grip / Tools' },
  { name: 'Folder', icon: Folder, label: 'General / Other' },
];

export const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, categoryToEdit }) => {
  const { addCategory, updateCategory, employees } = useApp();

  const isEditMode = !!categoryToEdit;

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [manager, setManager] = useState('');
  const [iconName, setIconName] = useState('Folder');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto generate Code from Name
  const generateCodeFromName = (val: string) => {
    if (!val) return 'CAT';
    const clean = val.replace(/[^a-zA-Z]/g, '').toUpperCase();
    if (clean.length >= 3) return clean.slice(0, 3);
    return (clean + 'CAT').slice(0, 3);
  };

  useEffect(() => {
    if (categoryToEdit) {
      setName(categoryToEdit.name || '');
      setCode(categoryToEdit.code || '');
      setDescription(categoryToEdit.description || '');
      setManager(categoryToEdit.manager || (employees[0]?.name || 'Studio Manager'));
      setIconName(categoryToEdit.iconName || 'Folder');
    } else {
      setName('');
      setCode('EQP');
      setDescription('');
      setManager(employees[0]?.name || 'Studio Manager');
      setIconName('Camera');
    }
  }, [categoryToEdit, isOpen, employees]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);

    const payload = {
      name: name.trim(),
      code: code.trim().toUpperCase() || generateCodeFromName(name),
      description: description.trim() || 'Studio equipment department category',
      manager: manager || 'Studio Manager',
      iconName,
      totalItems: categoryToEdit ? categoryToEdit.totalItems : 0,
      activeItems: categoryToEdit ? categoryToEdit.activeItems : 0,
      maintenanceItems: categoryToEdit ? categoryToEdit.maintenanceItems : 0,
      totalValue: categoryToEdit ? categoryToEdit.totalValue : 0,
    };

    if (isEditMode && categoryToEdit) {
      await updateCategory(categoryToEdit.id, payload);
    } else {
      await addCategory(payload);
    }

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <Folder className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {isEditMode ? 'Edit Category' : 'Create New Equipment Category'}
              </h3>
              <p className="text-xs text-gray-500">
                {isEditMode ? 'Modify category parameters, lead manager, or icon tag' : 'Add a new hardware department category to StudioTrack'}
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* Name & Code */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block font-bold text-gray-700 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEditMode) {
                    setCode(generateCodeFromName(e.target.value));
                  }
                }}
                placeholder="e.g. Camera, Lens, Tripod, Drone"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-semibold text-gray-900"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center justify-between">
                <span>Code Tag *</span>
                <button
                  type="button"
                  onClick={() => setCode(generateCodeFromName(name))}
                  className="text-[10px] text-[#2563EB] hover:underline flex items-center gap-0.5 cursor-pointer"
                >
                  <RefreshCw className="w-2.5 h-2.5" /> Auto
                </button>
              </label>
              <input
                type="text"
                required
                maxLength={4}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="CAM"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-mono font-bold text-[#2563EB] uppercase bg-blue-50/50"
              />
            </div>
          </div>

          {/* Manager Lead */}
          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5 text-blue-500" /> Category Lead Manager
            </label>
            <select
              value={manager}
              onChange={(e) => setManager(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium text-gray-800"
            >
              {employees.length > 0 ? (
                employees.map((emp) => (
                  <option key={emp.id} value={emp.name}>
                    {emp.name} ({emp.role})
                  </option>
                ))
              ) : (
                <option value="Studio Manager">Studio Manager</option>
              )}
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-bold text-gray-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. Cinema, mirrorless, and studio camera bodies"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-800"
            />
          </div>

          {/* Icon Selector Grid */}
          <div>
            <label className="block font-bold text-gray-700 mb-2">Category Icon Badge</label>
            <div className="grid grid-cols-7 gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
              {AVAILABLE_ICONS.map((item) => {
                const IconComp = item.icon;
                const isSelected = iconName === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setIconName(item.name)}
                    title={item.label}
                    className={`p-2.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-xs scale-105'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400 hover:text-blue-600'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-5 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl font-semibold shadow-xs cursor-pointer transition-colors disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isEditMode ? 'Save Category' : 'Create Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
