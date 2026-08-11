import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { loadBankDetails, saveBankDetails, BankDetails } from '../../lib/bankDetails';
import { 
  Building2, 
  Image as ImageIcon, 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Palette, 
  Shield, 
  ShieldCheck, 
  Lock, 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  Moon, 
  Sun, 
  Laptop, 
  UserCheck, 
  FileText, 
  Sparkles,
  Check,
  RotateCcw,
  Sliders,
  Calendar,
  Layers,
  CreditCard,
  Zap,
  Landmark
} from 'lucide-react';
import { UserRole } from '../../types';

interface PermissionItem {
  id: string;
  name: string;
  description: string;
}

const PERMISSIONS_LIST: PermissionItem[] = [
  { id: 'manage_equipment', name: 'Manage Equipment Catalog', description: 'Add, edit, retire, and update equipment specifications and status.' },
  { id: 'approve_requests', name: 'Approve Equipment Requests', description: 'Approve or reject reservation requests submitted by crew members.' },
  { id: 'process_returns', name: 'Process Equipment Returns', description: 'Check-in returned gear, conduct inspections, and flag damage reports.' },
  { id: 'manage_users', name: 'Manage Staff Directory', description: 'Add, edit, deactivate staff accounts, and assign system permissions.' },
  { id: 'view_audit_logs', name: 'Access Audit Logs & Reports', description: 'View historical activity logs, loss prevention stats, and export analytics.' },
  { id: 'system_backup', name: 'Manage System Backups', description: 'Export JSON backups, restore historical data, and adjust Firestore sync.' }
];

const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  'Studio Manager': ['manage_equipment', 'approve_requests', 'process_returns', 'manage_users', 'view_audit_logs', 'system_backup'],
  'Equipment Manager': ['manage_equipment', 'approve_requests', 'process_returns', 'view_audit_logs'],
  'Department Lead': ['approve_requests', 'process_returns'],
  'Employee': ['process_returns']
};

interface SettingsViewProps {
  onOpenUpgradeModal?: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ onOpenUpgradeModal }) => {
  const { 
    equipmentItems, 
    requests, 
    assignments, 
    returns, 
    activityLogs, 
    notifications,
    showToast 
  } = useApp();

  const { user, userProfile, role, upgradeSubscription, startFreeTrial } = useAuth();

  // Active Settings Tab
  const [activeTab, setActiveTab] = useState<'profile' | 'theme' | 'roles' | 'backup' | 'subscription'>('profile');

  // 1. Studio Profile State
  const [logoUrl, setLogoUrl] = useState('https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=300&q=80');
  const [studioName, setStudioName] = useState('StudioTrack Production Hub');
  const [studioAddress, setStudioAddress] = useState('742 Stage Line Boulevard, Soundstage 4B');
  const [cityStateZip, setCityStateZip] = useState('Los Angeles, CA 90028');
  const [phone, setPhone] = useState('+1 (323) 555-0199');
  const [email, setEmail] = useState('equipment@studiotrack.io');
  const [workingHours, setWorkingHours] = useState([
    { day: 'Monday - Friday', open: '08:00', close: '18:00', isOpen: true },
    { day: 'Saturday', open: '09:00', close: '15:00', isOpen: true },
    { day: 'Sunday', open: ' closed ', close: ' closed ', isOpen: false }
  ]);

  // 2. Theme State
  const [themeMode, setThemeMode] = useState<'light' | 'dark' | 'system'>('light');
  const [accentColor, setAccentColor] = useState<'blue' | 'emerald' | 'amber' | 'crimson' | 'violet'>('blue');
  const [compactDensity, setCompactDensity] = useState(false);
  const [showQROnLists, setShowQROnLists] = useState(true);

  // 3. Roles & Permissions State
  const [rolePermissions, setRolePermissions] = useState<Record<string, string[]>>(DEFAULT_ROLE_PERMISSIONS);

  // 4. Backup & Database State
  const [autoBackupFreq, setAutoBackupFreq] = useState<'daily' | 'weekly' | 'monthly' | 'disabled'>('daily');
  const [lastBackupDate, setLastBackupDate] = useState('2026-08-06 23:45');
  const [isExporting, setIsExporting] = useState(false);

  // Save Handlers
  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('Profile Saved', 'Studio profile details, logo, and working hours updated successfully.');
  };

  const handleSaveTheme = () => {
    showToast('Theme Updated', `UI theme set to ${themeMode.toUpperCase()} mode with ${accentColor} accent color.`);
  };

  const togglePermission = (roleName: string, permId: string) => {
    setRolePermissions(prev => {
      const current = prev[roleName] || [];
      const updated = current.includes(permId)
        ? current.filter(p => p !== permId)
        : [...current, permId];
      return { ...prev, [roleName]: updated };
    });
    showToast('Permissions Updated', `Modified ${permId} permission for ${roleName}.`);
  };

  // JSON Export Handler
  const handleExportData = () => {
    setIsExporting(true);
    setTimeout(() => {
      const backupData = {
        exportedAt: new Date().toISOString(),
        studioProfile: { studioName, logoUrl, studioAddress, cityStateZip, phone, email, workingHours },
        counts: {
          equipment: equipmentItems.length,
          requests: requests.length,
          assignments: assignments.length,
          returns: returns.length,
          logs: activityLogs.length
        },
        equipmentItems,
        requests,
        assignments,
        returns,
        activityLogs,
        notifications
      };

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(backupData, null, 2)
      )}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `StudioTrack_Backup_${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setIsExporting(false);
      setLastBackupDate(new Date().toLocaleString());
      showToast('Backup Exported', 'Complete JSON backup downloaded to your computer.', 'success');
    }, 600);
  };

  // JSON Import Handler
  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.equipmentItems || parsed.studioProfile) {
          showToast(
            'Backup Restored',
            `Successfully validated backup file from ${parsed.exportedAt || 'valid JSON'}.`,
            'success'
          );
        } else {
          showToast('Import Error', 'JSON file does not match StudioTrack database format.', 'error');
        }
      } catch (err) {
        showToast('Invalid File', 'Failed to parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-blue-100 text-[#2563EB] rounded-2xl shadow-2xs">
            <Sliders className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Studio Settings & Configuration</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage studio identity, theme aesthetics, role-based permission matrices, and cloud backups.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-gray-500 hidden md:inline">Current Role:</span>
          <span className="px-3 py-1 bg-blue-50 border border-blue-200 text-[#2563EB] font-extrabold text-xs rounded-full">
            {role}
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-2 overflow-x-auto text-xs">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/80'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Studio Profile</span>
        </button>

        <button
          onClick={() => setActiveTab('theme')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'theme'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/80'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Theme & Interface</span>
        </button>

        <button
          onClick={() => setActiveTab('roles')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'roles'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/80'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Roles & Permissions</span>
        </button>

        <button
          onClick={() => setActiveTab('backup')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'backup'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/80'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Backup & Database</span>
        </button>

        <button
          onClick={() => setActiveTab('subscription')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'subscription'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-900 border border-gray-200/80'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
          <span>Plan & Subscription (₹999/mo)</span>
        </button>
      </div>

      {/* TAB 1: STUDIO PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-6 text-xs">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#2563EB]" />
                  Studio Identity & Contact Details
                </h3>
                <p className="text-gray-500 text-[11px] mt-0.5">
                  Appears on equipment checkout receipts, QR tags, and return manifests.
                </p>
              </div>

              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </button>
            </div>

            {/* Logo Upload Section */}
            <div>
              <label className="block font-bold text-gray-800 mb-2">Studio Logo & Asset Branding</label>
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-gray-50/80 rounded-2xl border border-gray-200">
                <div className="w-20 h-20 rounded-2xl bg-white border border-gray-300 p-2 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Studio Logo" className="w-full h-full object-cover rounded-xl" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-gray-400" />
                  )}
                </div>

                <div className="flex-1 space-y-2 w-full">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 mb-1">Image URL / Preset Pick</label>
                    <input
                      type="text"
                      value={logoUrl}
                      onChange={(e) => setLogoUrl(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl font-mono text-xs focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-[10px] text-gray-400 font-bold">Preset Logos:</span>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('https://images.unsplash.com/photo-1518173946687-a4c8a383392e?auto=format&fit=crop&w=300&q=80')}
                      className="px-2 py-1 bg-white border border-gray-200 text-gray-700 rounded-lg text-[10px] font-bold hover:bg-gray-100 cursor-pointer"
                    >
                      Camera Lens
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=300&q=80')}
                      className="px-2 py-1 bg-white border border-gray-200 text-gray-700 rounded-lg text-[10px] font-bold hover:bg-gray-100 cursor-pointer"
                    >
                      Film Slate
                    </button>
                    <button
                      type="button"
                      onClick={() => setLogoUrl('https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=300&q=80')}
                      className="px-2 py-1 bg-white border border-gray-200 text-gray-700 rounded-lg text-[10px] font-bold hover:bg-gray-100 cursor-pointer"
                    >
                      Audio Console
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Profile Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Studio Name</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studioName}
                    onChange={(e) => setStudioName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Official Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Studio Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">City, State & Postal ZIP</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={cityStateZip}
                    onChange={(e) => setCityStateZip(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-gray-700 mb-1">Full Studio Address / Location</label>
                <input
                  type="text"
                  value={studioAddress}
                  onChange={(e) => setStudioAddress(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            </div>

            {/* Working Hours Schedule */}
            <div className="pt-4 border-t border-gray-100">
              <h4 className="font-bold text-gray-900 text-xs mb-3 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#2563EB]" />
                Studio Gear Checkout & Return Working Hours
              </h4>

              <div className="space-y-2">
                {workingHours.map((wh, idx) => (
                  <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 w-40">
                      <input
                        type="checkbox"
                        checked={wh.isOpen}
                        onChange={(e) => {
                          const updated = [...workingHours];
                          updated[idx].isOpen = e.target.checked;
                          setWorkingHours(updated);
                        }}
                        className="w-4 h-4 accent-[#2563EB] cursor-pointer"
                      />
                      <span className="font-bold text-gray-900 text-xs">{wh.day}</span>
                    </div>

                    {wh.isOpen ? (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">Hours:</span>
                        <input
                          type="text"
                          value={wh.open}
                          onChange={(e) => {
                            const updated = [...workingHours];
                            updated[idx].open = e.target.value;
                            setWorkingHours(updated);
                          }}
                          className="w-20 px-2 py-1 bg-white border border-gray-300 rounded-lg text-center font-bold text-gray-800"
                        />
                        <span className="text-gray-400">to</span>
                        <input
                          type="text"
                          value={wh.close}
                          onChange={(e) => {
                            const updated = [...workingHours];
                            updated[idx].close = e.target.value;
                            setWorkingHours(updated);
                          }}
                          className="w-20 px-2 py-1 bg-white border border-gray-300 rounded-lg text-center font-bold text-gray-800"
                        />
                      </div>
                    ) : (
                      <span className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200">
                        Closed All Day
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Studio Profile</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* TAB 2: THEME & INTERFACE */}
      {activeTab === 'theme' && (
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-6 text-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#2563EB]" />
                Appearance & Visual Theme Customization
              </h3>
              <p className="text-gray-500 text-[11px] mt-0.5">
                Customize color palette, layout contrast, and density preferences.
              </p>
            </div>

            <button
              onClick={handleSaveTheme}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Apply Theme</span>
            </button>
          </div>

          {/* Theme Mode Selection */}
          <div>
            <label className="block font-bold text-gray-800 mb-3">Color Mode Preference</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setThemeMode('light')}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                  themeMode === 'light'
                    ? 'border-[#2563EB] bg-blue-50/60 ring-2 ring-blue-500/20'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="p-3 rounded-full bg-amber-100 text-amber-600">
                  <Sun className="w-6 h-6" />
                </div>
                <div className="font-bold text-gray-900">Light High-Contrast</div>
                <div className="text-[10px] text-gray-500 text-center">Clean off-white canvas tailored for studio lighting environments.</div>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('dark')}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                  themeMode === 'dark'
                    ? 'border-[#2563EB] bg-gray-900 text-white ring-2 ring-blue-500/30'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="p-3 rounded-full bg-gray-800 text-blue-400">
                  <Moon className="w-6 h-6" />
                </div>
                <div className={`font-bold ${themeMode === 'dark' ? 'text-white' : 'text-gray-900'}`}>Dark Cinema Canvas</div>
                <div className={`text-[10px] text-center ${themeMode === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Low-glare dark palette designed for edit suites and soundstages.
                </div>
              </button>

              <button
                type="button"
                onClick={() => setThemeMode('system')}
                className={`p-4 rounded-2xl border flex flex-col items-center gap-2 cursor-pointer transition-all ${
                  themeMode === 'system'
                    ? 'border-[#2563EB] bg-blue-50/60 ring-2 ring-blue-500/20'
                    : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="p-3 rounded-full bg-blue-100 text-blue-600">
                  <Laptop className="w-6 h-6" />
                </div>
                <div className="font-bold text-gray-900">System Auto Sync</div>
                <div className="text-[10px] text-gray-500 text-center">Matches OS system dark mode settings automatically.</div>
              </button>
            </div>
          </div>

          {/* Accent Color Palette */}
          <div className="pt-4 border-t border-gray-100">
            <label className="block font-bold text-gray-800 mb-3">Accent Brand Color Palette</label>
            <div className="flex flex-wrap items-center gap-3">
              {[
                { id: 'blue', name: 'Studio Blue', color: 'bg-blue-600' },
                { id: 'emerald', name: 'Emerald Green', color: 'bg-emerald-600' },
                { id: 'amber', name: 'Sunset Amber', color: 'bg-amber-600' },
                { id: 'crimson', name: 'Velvet Crimson', color: 'bg-rose-600' },
                { id: 'violet', name: 'Deep Violet', color: 'bg-purple-600' }
              ].map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => setAccentColor(acc.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border font-bold text-xs cursor-pointer transition-all ${
                    accentColor === acc.id
                      ? 'border-gray-900 bg-gray-900 text-white shadow-xs'
                      : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className={`w-3.5 h-3.5 rounded-full ${acc.color} inline-block`} />
                  <span>{acc.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Display Density Toggles */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <h4 className="font-bold text-gray-900 text-xs mb-3">Density & Visual Layout Toggles</h4>

            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
              <div>
                <div className="font-bold text-gray-900">Compact Equipment Rows</div>
                <div className="text-gray-500 text-[11px]">Reduces line height & padding in equipment catalog tables for high-density screens.</div>
              </div>
              <input
                type="checkbox"
                checked={compactDensity}
                onChange={(e) => setCompactDensity(e.target.checked)}
                className="w-4 h-4 accent-[#2563EB] cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
              <div>
                <div className="font-bold text-gray-900">Display Direct Asset QR Tags</div>
                <div className="text-gray-500 text-[11px]">Show mini QR code badges next to serial tags in equipment lists.</div>
              </div>
              <input
                type="checkbox"
                checked={showQROnLists}
                onChange={(e) => setShowQROnLists(e.target.checked)}
                className="w-4 h-4 accent-[#2563EB] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ROLES & PERMISSIONS */}
      {activeTab === 'roles' && (
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-6 text-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#2563EB]" />
                Role-Based Access Control (RBAC) Matrix
              </h3>
              <p className="text-gray-500 text-[11px] mt-0.5">
                Configure functional privileges for Studio Managers, Equipment Managers, Leads, and Crew Members.
              </p>
            </div>

            <button
              onClick={() => {
                setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
                showToast('Permissions Reset', 'Restored default security rules matrix.');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>
          </div>

          {/* Matrix Table */}
          <div className="overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200 text-[11px] font-extrabold text-gray-700 uppercase tracking-wider">
                  <th className="p-3.5 w-1/3">Permission Rule</th>
                  <th className="p-3.5 text-center">Studio Manager</th>
                  <th className="p-3.5 text-center">Equipment Manager</th>
                  <th className="p-3.5 text-center">Dept Lead</th>
                  <th className="p-3.5 text-center">Employee / Crew</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {PERMISSIONS_LIST.map((perm) => (
                  <tr key={perm.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="p-3.5">
                      <div className="font-bold text-gray-900 text-xs">{perm.name}</div>
                      <div className="text-[11px] text-gray-500 mt-0.5">{perm.description}</div>
                    </td>

                    {['Studio Manager', 'Equipment Manager', 'Department Lead', 'Employee'].map((rName) => {
                      const hasPerm = (rolePermissions[rName] || []).includes(perm.id);
                      return (
                        <td key={rName} className="p-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => togglePermission(rName, perm.id)}
                            className={`p-2 rounded-xl transition-all cursor-pointer ${
                              hasPerm
                                ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                            }`}
                            title={`Toggle ${perm.name} for ${rName}`}
                          >
                            <Check className={`w-4 h-4 ${hasPerm ? 'opacity-100' : 'opacity-20'}`} />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-start gap-3">
            <Shield className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-gray-900 text-xs">Security Enforcement Notice</div>
              <div className="text-[11px] text-gray-600 mt-0.5">
                Role rules are automatically checked against Firestore security rules during read and write operations.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: BACKUP & DATABASE */}
      {activeTab === 'backup' && (
        <div className="space-y-6">
          {/* Firestore Connection Stats Banner */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-[#2563EB]" />
                Cloud Firestore Storage Statistics
              </h3>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-extrabold text-[11px] rounded-full flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Connected Live
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="text-gray-500 text-[11px]">Equipment Records</div>
                <div className="text-lg font-black text-gray-900 mt-1">{equipmentItems.length}</div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="text-gray-500 text-[11px]">Active Requests</div>
                <div className="text-lg font-black text-gray-900 mt-1">{requests.length}</div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="text-gray-500 text-[11px]">Loan Assignments</div>
                <div className="text-lg font-black text-gray-900 mt-1">{assignments.length}</div>
              </div>

              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200">
                <div className="text-gray-500 text-[11px]">Audit Logs</div>
                <div className="text-lg font-black text-gray-900 mt-1">{activityLogs.length}</div>
              </div>
            </div>
          </div>

          {/* Backup Operations Card */}
          <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-6 text-xs">
            <div>
              <h3 className="font-bold text-gray-900 text-sm mb-1">Manual JSON Export & Import</h3>
              <p className="text-gray-500 text-[11px]">
                Create full offline database backups or import historical JSON archives.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Export Box */}
              <div className="p-5 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
                <div className="flex items-center gap-2 text-blue-900 font-bold">
                  <Download className="w-4 h-4 text-[#2563EB]" />
                  <span>Download Complete Backup</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Generates a full `.json` file containing all gear records, serial tags, checkout logs, and user activity.
                </p>
                <div className="text-[10px] font-mono text-gray-500">
                  Last Backup: <span className="font-bold text-gray-700">{lastBackupDate}</span>
                </div>
                <button
                  onClick={handleExportData}
                  disabled={isExporting}
                  className="w-full flex items-center justify-center gap-2 py-2.5 bg-[#2563EB] hover:bg-blue-700 text-white font-bold rounded-xl shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  <span>{isExporting ? 'Packaging JSON...' : 'Export JSON Backup'}</span>
                </button>
              </div>

              {/* Import Box */}
              <div className="p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100 space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-bold">
                  <Upload className="w-4 h-4 text-emerald-600" />
                  <span>Restore from JSON File</span>
                </div>
                <p className="text-[11px] text-gray-600 leading-relaxed">
                  Upload a previously exported StudioTrack `.json` file to restore equipment catalog and logs.
                </p>
                <label className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-2xs transition-colors cursor-pointer text-center">
                  <Upload className="w-4 h-4" />
                  <span>Select JSON File</span>
                  <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
                </label>
              </div>
            </div>

            {/* Auto-Backup Schedule */}
            <div className="pt-4 border-t border-gray-100">
              <h4 className="font-bold text-gray-900 text-xs mb-3">Automated Backup Frequency</h4>
              <div className="flex flex-col sm:flex-row items-center justify-between p-4 bg-gray-50 rounded-2xl border border-gray-200 gap-4">
                <div>
                  <div className="font-bold text-gray-900">Snapshot Frequency</div>
                  <div className="text-gray-500 text-[11px]">
                    Automatic Firestore cloud snapshot created in background storage.
                  </div>
                </div>

                <select
                  value={autoBackupFreq}
                  onChange={(e) => {
                    setAutoBackupFreq(e.target.value as any);
                    showToast('Backup Schedule Updated', `Auto-backup frequency set to ${e.target.value}.`);
                  }}
                  className="px-4 py-2 bg-white border border-gray-300 rounded-xl font-bold text-gray-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                  <option value="daily">Daily Snapshot (Recommended)</option>
                  <option value="weekly">Weekly Snapshot</option>
                  <option value="monthly">Monthly Snapshot</option>
                  <option value="disabled">Disabled</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: SUBSCRIPTION & PLAN */}
      {activeTab === 'subscription' && (
        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-2xs space-y-6 text-xs">
          <div className="flex items-center justify-between pb-4 border-b border-gray-100">
            <div>
              <h3 className="font-bold text-gray-900 text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-400" />
                Studio Plan & Service Subscription
              </h3>
              <p className="text-gray-500 text-[11px] mt-0.5">
                Manage your 10-day free trial status, view billing details, and choose Monthly (₹999/mo) or Yearly (₹9,999/yr) plans.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-semibold">Status:</span>
              <span className={`px-3 py-1 rounded-full text-xs font-black ${
                userProfile?.subscriptionStatus === 'subscribed'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}>
                {userProfile?.subscriptionStatus === 'subscribed'
                  ? 'PRO SUBSCRIBED'
                  : `10-DAY TRIAL (${userProfile?.trialDaysRemaining ?? 10} DAYS LEFT)`}
              </span>
            </div>
          </div>

          {/* Current Plan Overview Card */}
          <div className="p-6 bg-linear-to-r from-slate-900 via-blue-950 to-slate-900 rounded-2xl text-white space-y-4 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs text-amber-300 font-extrabold uppercase tracking-wider">Active Subscription</div>
                <h4 className="text-xl font-black text-white mt-1">
                  {userProfile?.subscriptionPlan || 'Pro Studio Plan (₹999/month)'}
                </h4>
                <p className="text-xs text-gray-300 mt-1 max-w-md">
                  {userProfile?.subscriptionStatus === 'subscribed'
                    ? 'Your account is fully upgraded with recurring monthly access for ₹999/-.'
                    : `Enjoying 10 days of free full access. You have ${userProfile?.trialDaysRemaining ?? 10} days remaining out of 10.`}
                </p>

                {userProfile?.subscriptionStatus !== 'subscribed' && (
                  <div className="pt-2 max-w-sm space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-bold text-amber-300">
                      <span>Trial Progress</span>
                      <span>{userProfile?.trialDaysRemaining ?? 10} / 10 Days Left</span>
                    </div>
                    <div className="w-full h-2 bg-white/20 rounded-full overflow-hidden p-0.5">
                      <div 
                        className="h-full bg-amber-400 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, (((userProfile?.trialDaysRemaining ?? 10) / 10) * 100)))}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="sm:text-right shrink-0">
                <div className="text-3xl font-black text-amber-300">
                  {userProfile?.subscriptionPlan?.includes('9,999') ? '₹9,999' : '₹999'}
                </div>
                <div className="text-[11px] text-gray-300 font-semibold">
                  {userProfile?.subscriptionPlan?.includes('9,999') ? 'per year' : 'per month'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-4 text-gray-300 font-medium">
                <span>• Unlimited Equipment Items</span>
                <span>• Secure Email & Google Login</span>
                <span>• QR Inventory Scanning</span>
              </div>

              <div className="flex items-center gap-2">
                {userProfile?.subscriptionStatus === 'subscribed' ? (
                  <button
                    type="button"
                    onClick={() => {
                      startFreeTrial();
                      showToast('Free Trial Activated', 'Switched account to active 10-day free trial mode!', 'info');
                    }}
                    className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Switch to 10-Day Trial</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      startFreeTrial();
                      showToast('Trial Refreshed', '10-Day free trial reset to 10 full remaining days!', 'success');
                    }}
                    className="px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
                    <span>Reset 10-Day Trial</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (onOpenUpgradeModal) {
                      onOpenUpgradeModal();
                    } else {
                      upgradeSubscription('Pro Studio Plan (₹999/month)');
                      showToast('🎉 Plan Upgraded!', 'Payment processed. Pro plan active!', 'success');
                    }
                  }}
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-2 hover:scale-[1.02]"
                >
                  <Zap className="w-4 h-4 fill-slate-950" />
                  <span>Select Plan & Upgrade</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Payment Options Action Box */}
          <div className="p-5 bg-linear-to-br from-blue-50 via-indigo-50/50 to-slate-50 rounded-2xl border border-blue-200/80 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-extrabold text-gray-900 text-sm flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#2563EB]" />
                  <span>Pro Plan Payment Options</span>
                </h4>
                <p className="text-gray-600 text-[11px] mt-0.5">
                  Scan PhonePe QR Code, pay via UPI, Credit/Debit Cards, or NetBanking to maintain active studio service.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenUpgradeModal?.()}
                className="px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white font-extrabold rounded-xl shadow-2xs transition-all cursor-pointer flex items-center gap-1.5 shrink-0"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Open Payment Gateway</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
              <div 
                onClick={() => onOpenUpgradeModal?.()}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:border-blue-300 shadow-2xs cursor-pointer transition-all hover:scale-[1.01]"
              >
                <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                  <Zap className="w-3.5 h-3.5 text-purple-600" />
                  <span>PhonePe QR</span>
                </div>
                <div className="text-[10px] text-gray-500">Scan & Pay via PhonePe / UPI</div>
              </div>

              <div 
                onClick={() => onOpenUpgradeModal?.()}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:border-blue-300 shadow-2xs cursor-pointer transition-all hover:scale-[1.01]"
              >
                <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                  <span>UPI VPA</span>
                </div>
                <div className="text-[10px] text-gray-500">Direct GPay & PhonePe</div>
              </div>

              <div 
                onClick={() => onOpenUpgradeModal?.()}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:border-blue-300 shadow-2xs cursor-pointer transition-all hover:scale-[1.01]"
              >
                <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Cards</span>
                </div>
                <div className="text-[10px] text-gray-500">Visa, Mastercard, RuPay</div>
              </div>

              <div 
                onClick={() => onOpenUpgradeModal?.()}
                className="p-3 bg-white rounded-xl border border-gray-200 hover:border-blue-300 shadow-2xs cursor-pointer transition-all hover:scale-[1.01]"
              >
                <div className="font-bold text-gray-900 flex items-center gap-1.5 mb-1">
                  <Landmark className="w-3.5 h-3.5 text-amber-600" />
                  <span>NetBanking</span>
                </div>
                <div className="text-[10px] text-gray-500">All major banks supported</div>
              </div>
            </div>
          </div>

          {/* Billing & Payment History Simulation */}
          <div className="space-y-3">
            <h4 className="font-bold text-gray-900 text-xs">Billing & Invoices</h4>
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200 space-y-2">
              <div className="flex items-center justify-between py-2 border-b border-gray-200/80 text-xs">
                <div>
                  <div className="font-bold text-gray-900">10-Day Free Trial Activation</div>
                  <div className="text-[10px] text-gray-500">Activated for Studio Manager Account</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-emerald-600">Free Trial (₹0)</div>
                  <div className="text-[10px] text-gray-400">10 Days Access</div>
                </div>
              </div>

              {userProfile?.subscriptionStatus === 'subscribed' && (
                <div className="flex items-center justify-between py-2 text-xs">
                  <div>
                    <div className="font-bold text-gray-900">
                      {userProfile?.subscriptionPlan || 'Pro Studio Plan'}
                    </div>
                    <div className="text-[10px] text-gray-500">Billed via Bank / UPI</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-gray-900">
                      {userProfile?.subscriptionPlan?.includes('9,999') ? '₹9,999.00' : '₹999.00'}
                    </div>
                    <div className="text-[10px] text-emerald-600 font-bold">Paid • Invoice #INV-2026-099</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
