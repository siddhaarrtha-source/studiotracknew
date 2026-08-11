import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  User, 
  Mail, 
  Phone, 
  Briefcase, 
  Building2, 
  IdCard, 
  Check, 
  ShieldAlert, 
  Image as ImageIcon,
  UserCheck,
  Calendar,
  Sparkles,
  Camera
} from 'lucide-react';
import { Employee, EmployeeStatus } from '../../types';

interface EmployeeModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  employeeToEdit?: Employee | null;
}

const DEPARTMENTS = [
  'Camera',
  'Lighting',
  'Microphones & Audio',
  'Grip & Support',
  'Tripods & Rig Support',
  'Drones & Aerial',
  'Batteries & Power',
  'Memory Cards & Media',
  'Post Production & DIT',
  'Studio Operations'
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&auto=format&fit=crop&q=80'
];

export const EmployeeModal: React.FC<EmployeeModalProps> = (props) => {
  const { 
    addEmployee, 
    updateEmployee, 
    employees,
    isEmployeeModalOpen,
    setIsEmployeeModalOpen,
    editingEmployee,
    setEditingEmployee
  } = useApp();

  const isOpen = props.isOpen !== undefined ? props.isOpen : isEmployeeModalOpen;
  const onClose = props.onClose || (() => {
    setIsEmployeeModalOpen(false);
    setEditingEmployee(null);
  });
  const employeeToEdit = props.employeeToEdit !== undefined ? props.employeeToEdit : editingEmployee;

  const isEditMode = !!employeeToEdit;

  const [employeeId, setEmployeeId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('Camera');
  const [designation, setDesignation] = useState('');
  const [avatar, setAvatar] = useState('');
  const [status, setStatus] = useState<EmployeeStatus>('active');
  const [joinedDate, setJoinedDate] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Generate initials for avatar fallback
  const getInitials = (fullName: string) => {
    if (!fullName) return 'EM';
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return fullName.slice(0, 2).toUpperCase();
  };

  useEffect(() => {
    if (employeeToEdit) {
      setEmployeeId(employeeToEdit.employeeId || employeeToEdit.id || '');
      setName(employeeToEdit.name || '');
      setEmail(employeeToEdit.email || '');
      setPhone(employeeToEdit.phone || '');
      setDepartment(employeeToEdit.department || 'Camera');
      setDesignation(employeeToEdit.designation || employeeToEdit.role || '');
      setAvatar(employeeToEdit.avatar || getInitials(employeeToEdit.name));
      setStatus(employeeToEdit.status || 'active');
      setJoinedDate(employeeToEdit.joinedDate || new Date().toISOString().split('T')[0]);
    } else {
      const nextId = `EMP-${(employees.length + 101).toString()}`;
      setEmployeeId(nextId);
      setName('');
      setEmail('');
      setPhone('');
      setDepartment('Camera');
      setDesignation('Cinematographer');
      setAvatar('SJ');
      setStatus('active');
      setJoinedDate(new Date().toISOString().split('T')[0]);
    }
  }, [employeeToEdit, isOpen, employees]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    setIsSubmitting(true);

    const avatarValue = avatar.trim() || getInitials(name);

    const payload = {
      employeeId: employeeId.trim() || `EMP-${Date.now().toString().slice(-3)}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+1 (555) 000-0000',
      department,
      designation: designation.trim() || 'Crew Member',
      role: designation.trim() || 'Crew Member',
      avatar: avatarValue,
      status,
      joinedDate: joinedDate || new Date().toISOString().split('T')[0],
      assignedItemsCount: employeeToEdit ? employeeToEdit.assignedItemsCount : 0
    };

    if (isEditMode && employeeToEdit) {
      await updateEmployee(employeeToEdit.id, payload);
    } else {
      await addEmployee(payload);
    }

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full border border-gray-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 my-8">
        
        {/* Header */}
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-base">
                {isEditMode ? 'Edit Employee Profile' : 'Add New Crew Member'}
              </h3>
              <p className="text-xs text-gray-500">
                {isEditMode ? 'Update staff badge ID, role designation, department, or status' : 'Register a new studio staff member or crew technician'}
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
          
          {/* Informational Sync Banner */}
          <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <p className="text-[11px] text-blue-900 leading-relaxed">
              <strong className="font-bold text-[#2563EB]">Auto-Sync Team Access:</strong> When you register an employee with their email address, they can log in using that email. Their account will automatically sync all studio equipment, bookings, and crew activity under your studio service!
            </p>
          </div>

          {/* Employee Badge ID & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
                <IdCard className="w-3.5 h-3.5 text-blue-600" /> Employee ID *
              </label>
              <input
                type="text"
                required
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value.toUpperCase())}
                placeholder="EMP-101"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-mono font-bold text-[#2563EB] uppercase bg-blue-50/50"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Status *</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as EmployeeStatus)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-semibold text-gray-800"
              >
                <option value="active">Active (On Duty)</option>
                <option value="on_set">On Set (Production)</option>
                <option value="offsite">Offsite / Remote</option>
                <option value="on_leave">On Leave / Vacation</option>
                <option value="inactive">Deactivated (Inactive)</option>
              </select>
            </div>
          </div>

          {/* Full Name & Designation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. John Doe"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs font-semibold text-gray-900"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Designation / Role *</label>
              <input
                type="text"
                required
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Lead Cinematographer"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
              />
            </div>
          </div>

          {/* Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-gray-400" /> Work Email *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah.j@studiotrack.io"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-gray-400" /> Contact Phone
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
              />
            </div>
          </div>

          {/* Department & Joined Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5 text-gray-400" /> Department *
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] bg-white text-xs font-medium text-gray-800"
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-gray-400" /> Joining Date
              </label>
              <input
                type="date"
                value={joinedDate}
                onChange={(e) => setJoinedDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
              />
            </div>
          </div>

          {/* Profile Photo / Avatar Selector */}
          <div>
            <label className="block font-bold text-gray-700 mb-1 flex items-center gap-1">
              <ImageIcon className="w-3.5 h-3.5 text-blue-500" /> Profile Photo (URL or Initials)
            </label>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-sm border-2 border-blue-200 overflow-hidden shrink-0 shadow-xs">
                {avatar.startsWith('http') ? (
                  <img src={avatar} alt={name} className="w-full h-full object-cover" />
                ) : (
                  <span>{avatar || getInitials(name)}</span>
                )}
              </div>

              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="Enter image URL or initials (e.g. SJ)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
              />
            </div>

            {/* Quick Preset Photo Picker */}
            <div className="mt-2.5">
              <span className="text-[10px] font-semibold text-gray-500 mb-1.5 block">Quick Select Preset Photo:</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAvatar(getInitials(name))}
                  className="px-2.5 py-1 text-[11px] font-bold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors cursor-pointer"
                >
                  Text Initials ({getInitials(name)})
                </button>

                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatar(url)}
                    className="w-7 h-7 rounded-full overflow-hidden border border-gray-300 hover:border-blue-500 hover:scale-110 transition-all cursor-pointer"
                  >
                    <img src={url} alt={`Preset ${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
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
              <span>{isEditMode ? 'Save Employee Profile' : 'Create Employee'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
