import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { 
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
  Plus, 
  Edit3, 
  Trash2, 
  Search, 
  Tag, 
  UserCheck, 
  DollarSign, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  PackageCheck
} from 'lucide-react';
import { Category, EquipmentItem } from '../../types';
import { CategoryModal } from '../modals/CategoryModal';

export const CategoriesView: React.FC = () => {
  const { categories, equipmentList, setCurrentTab, deleteCategory } = useApp();
  const { isManager } = useAuth();

  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Camera': return <Camera className="w-5 h-5 text-[#2563EB]" />;
      case 'Disc': return <Disc className="w-5 h-5 text-blue-500" />;
      case 'Sun': return <Sun className="w-5 h-5 text-amber-500" />;
      case 'Mic': return <Mic className="w-5 h-5 text-emerald-500" />;
      case 'Layers': return <Layers className="w-5 h-5 text-indigo-500" />;
      case 'Plane': return <Plane className="w-5 h-5 text-sky-500" />;
      case 'Zap': return <Zap className="w-5 h-5 text-amber-600" />;
      case 'HardDrive': return <HardDrive className="w-5 h-5 text-purple-500" />;
      case 'Tv': return <Tv className="w-5 h-5 text-violet-500" />;
      case 'Laptop': return <Laptop className="w-5 h-5 text-rose-500" />;
      case 'Film': return <Film className="w-5 h-5 text-red-500" />;
      case 'Box': return <Box className="w-5 h-5 text-orange-500" />;
      case 'Wrench': return <Wrench className="w-5 h-5 text-[#2563EB]" />;
      default: return <Folder className="w-5 h-5 text-[#2563EB]" />;
    }
  };

  // Filter categories by search
  const filteredCategories = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return categories;
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)) ||
        (c.manager && c.manager.toLowerCase().includes(q))
    );
  }, [categories, search]);

  // Overall statistics
  const totalEquipmentUnits = useMemo(() => {
    return equipmentList.length;
  }, [equipmentList]);

  const totalValuation = useMemo(() => {
    return equipmentList.reduce((acc, item) => acc + (item.value || 0), 0);
  }, [equipmentList]);

  const handleOpenCreateModal = () => {
    setEditingCategory(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (cat: Category, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCategory(cat);
    setIsModalOpen(true);
  };

  const handleDeleteCategory = async (cat: Category, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteCategory(cat.id);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Folder className="w-5 h-5 text-[#2563EB]" />
              Equipment Category Management
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-50 text-[#2563EB] border border-blue-200">
              {categories.length} Department Categories
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Manage studio hardware categories, lead department heads, and monitor item count distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isManager && (
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Category</span>
            </button>
          )}

          <button
            onClick={() => setCurrentTab('equipment')}
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <span>View All Gear</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Total Categories</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">{categories.length} Departments</div>
            <div className="text-[11px] text-blue-600 font-semibold mt-1">Camera, Lens, Tripod, Audio, etc.</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
            <Folder className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Total Equipment Registered</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">{totalEquipmentUnits} Units</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">Live synchronized in Firestore</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <PackageCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Total Asset Valuation</div>
            <div className="text-xl font-black text-gray-900 mt-0.5 font-mono">${totalValuation.toLocaleString()} USD</div>
            <div className="text-[11px] text-indigo-600 font-semibold mt-1">Combined inventory purchase cost</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories by name (e.g. Camera, Drone, Battery), tag code, or manager..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900"
          />
        </div>

        <div className="text-xs font-semibold text-gray-500 shrink-0">
          Showing <span className="text-gray-900 font-bold">{filteredCategories.length}</span> of {categories.length} categories
        </div>
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCategories.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-gray-200 text-gray-400 text-xs">
            No equipment categories found matching "{search}".
          </div>
        ) : (
          filteredCategories.map((cat) => {
            // Compute real Equipment Count from equipmentList (excluding archived/retired)
            const itemsInCategory = equipmentList.filter((e) => {
              if (e.archived || e.status === 'retired') return false;
              if (e.category === cat.name) return true;
              if (e.category && cat.name && e.category.toLowerCase() === cat.name.toLowerCase()) return true;
              return false;
            });

            const registeredCount = itemsInCategory.length;
            
            const availableCount = itemsInCategory.filter((e) => e.status === 'available').length;

            const assignedCount = itemsInCategory.filter((e) => e.status === 'assigned').length;

            const maintenanceCount = itemsInCategory.filter((e) => e.status === 'maintenance' || e.condition === 'needs_maintenance' || e.condition === 'damaged').length;

            const categoryValuation = itemsInCategory.reduce((acc, curr) => acc + (curr.value || 0), 0);

            const utilizationRate = registeredCount > 0 
              ? Math.min(100, Math.round((assignedCount / registeredCount) * 100))
              : 0;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all duration-200 flex flex-col justify-between group"
              >
                <div>
                  {/* Category Header Row */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center border border-blue-100 group-hover:scale-105 transition-transform">
                        {getIcon(cat.iconName)}
                      </div>
                      <div>
                        <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-[#2563EB] rounded-md border border-blue-100 uppercase">
                          {cat.code}
                        </span>
                      </div>
                    </div>

                    {/* Manager Action Buttons */}
                    {isManager && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => handleOpenEditModal(cat, e)}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                          title="Edit Category"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDeleteCategory(cat, e)}
                          className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Category Title & Description */}
                  <h3 className="font-bold text-gray-900 text-base group-hover:text-[#2563EB] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2 min-h-[32px]">
                    {cat.description || 'Hardware equipment category for studio productions.'}
                  </p>

                  {/* PROMINENT EQUIPMENT COUNT CALLOUT BOX */}
                  <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
                        <PackageCheck className="w-4 h-4 text-[#2563EB]" />
                        <span>Equipment Count:</span>
                      </span>
                      <span className="text-sm font-black text-[#2563EB] bg-white px-2.5 py-0.5 rounded-lg border border-gray-200 shadow-2xs font-mono">
                        {registeredCount} {registeredCount === 1 ? 'Unit' : 'Units'}
                      </span>
                    </div>

                    {/* Breakdown Pill Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                      <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 font-bold rounded-md border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {availableCount} Available
                      </span>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-md border border-blue-200">
                        {assignedCount} Loaned
                      </span>
                      {maintenanceCount > 0 && (
                        <span className="px-2 py-0.5 bg-amber-50 text-amber-700 font-bold rounded-md border border-amber-200 flex items-center gap-1">
                          <ShieldAlert className="w-3 h-3" /> {maintenanceCount} Maintenance
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Department Details */}
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-gray-600">
                      <span>Total Category Value:</span>
                      <span className="font-bold text-gray-900 font-mono">
                        ${categoryValuation.toLocaleString()} USD
                      </span>
                    </div>

                    <div className="flex justify-between text-gray-600">
                      <span className="flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5 text-gray-400" /> Category Lead:
                      </span>
                      <span className="font-semibold text-gray-900">{cat.manager || 'Studio Lead'}</span>
                    </div>
                  </div>

                  {/* Utilization Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-500 font-medium">On-Set Utilization Rate</span>
                      <span className="font-bold text-gray-900">{utilizationRate}%</span>
                    </div>
                    <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#2563EB] h-full rounded-full transition-all duration-300"
                        style={{ width: `${utilizationRate}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-5 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => setCurrentTab('equipment')}
                    className="w-full py-2 bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-[#2563EB] rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>View Equipment in {cat.name}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Category Modal */}
      <CategoryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        categoryToEdit={editingCategory}
      />
    </div>
  );
};
