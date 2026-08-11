import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import { 
  Wrench, 
  Plus, 
  Filter, 
  Eye, 
  ArrowUpDown, 
  Tag, 
  MapPin, 
  DollarSign, 
  Search, 
  Edit3, 
  Archive, 
  Trash2, 
  QrCode, 
  ChevronLeft, 
  ChevronRight, 
  LayoutGrid, 
  List,
  Calendar,
  ShieldAlert,
  Sparkles,
  Layers,
  Award
} from 'lucide-react';
import { EquipmentStatus, EquipmentCondition, EquipmentItem } from '../../types';

export const EquipmentView: React.FC = () => {
  const { 
    equipmentList, 
    categories, 
    setSelectedEquipmentItem, 
    setEditingEquipmentItem,
    setIsNewEquipmentModalOpen,
    setQrModalItem,
    archiveEquipmentItem,
    deleteEquipmentItem,
    isFirestoreConnected
  } = useApp();

  const { isManager } = useAuth();

  // Local state
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedCondition, setSelectedCondition] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [showArchived, setShowArchived] = useState<boolean>(false);
  
  // Sorting & View
  const [sortBy, setSortBy] = useState<'name' | 'value' | 'tag' | 'purchaseDate' | 'category'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Pagination state
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Locations list derived from equipment
  const locations = useMemo(() => {
    const setLocs = new Set<string>();
    equipmentList.forEach(e => { if (e.location) setLocs.add(e.location); });
    return Array.from(setLocs);
  }, [equipmentList]);

  // Filtering Logic
  const filteredEquipment = useMemo(() => {
    return equipmentList.filter((item) => {
      // Archive Filter
      if (!showArchived && (item.archived || item.status === 'retired')) {
        return false;
      }

      // Search Filter
      const query = search.toLowerCase().trim();
      const matchesSearch = !query || 
        item.name.toLowerCase().includes(query) ||
        item.tag.toLowerCase().includes(query) ||
        (item.brand && item.brand.toLowerCase().includes(query)) ||
        item.model.toLowerCase().includes(query) ||
        item.serialNumber.toLowerCase().includes(query) ||
        (item.assignedToName && item.assignedToName.toLowerCase().includes(query)) ||
        item.location.toLowerCase().includes(query);

      // Category & Status & Condition & Location Filter
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesStatus = selectedStatus === 'All' || item.status === selectedStatus;
      const matchesCondition = selectedCondition === 'All' || item.condition === selectedCondition;
      const matchesLocation = selectedLocation === 'All' || item.location === selectedLocation;

      return matchesSearch && matchesCategory && matchesStatus && matchesCondition && matchesLocation;
    }).sort((a, b) => {
      let comp = 0;
      if (sortBy === 'name') comp = a.name.localeCompare(b.name);
      else if (sortBy === 'value') comp = (a.value || 0) - (b.value || 0);
      else if (sortBy === 'tag') comp = a.tag.localeCompare(b.tag);
      else if (sortBy === 'category') comp = a.category.localeCompare(b.category);
      else if (sortBy === 'purchaseDate') comp = (a.purchaseDate || '').localeCompare(b.purchaseDate || '');

      return sortOrder === 'asc' ? comp : -comp;
    });
  }, [equipmentList, search, selectedCategory, selectedStatus, selectedCondition, selectedLocation, showArchived, sortBy, sortOrder]);

  // Pagination Math
  const totalItems = filteredEquipment.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  
  const paginatedEquipment = useMemo(() => {
    const start = (validCurrentPage - 1) * pageSize;
    return filteredEquipment.slice(start, start + pageSize);
  }, [filteredEquipment, validCurrentPage, pageSize]);

  const handleSort = (field: 'name' | 'value' | 'tag' | 'purchaseDate' | 'category') => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleEdit = (item: EquipmentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingEquipmentItem(item);
    setIsNewEquipmentModalOpen(true);
  };

  // Delete Confirmation modal state
  const [itemToDelete, setItemToDelete] = useState<EquipmentItem | null>(null);

  const handleArchive = async (item: EquipmentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    const isArchived = item.archived || item.status === 'retired';
    await archiveEquipmentItem(item.id, !isArchived);
  };

  const handleDelete = (item: EquipmentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setItemToDelete(item);
  };

  const handleOpenQR = (item: EquipmentItem, e: React.MouseEvent) => {
    e.stopPropagation();
    setQrModalItem(item);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner & Main Action Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Wrench className="w-5 h-5 text-[#2563EB]" />
              Equipment Inventory
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-200">
              {filteredEquipment.length} Total Units
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Real-time equipment database synced with Firestore. Track cinema gear, cameras, lighting rigs, and audio packages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Switcher */}
          <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${viewMode === 'table' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${viewMode === 'cards' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-900'}`}
              title="Grid Card View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          {isManager && (
            <button
              onClick={() => {
                setEditingEquipmentItem(null);
                setIsNewEquipmentModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Equipment</span>
            </button>
          )}
        </div>
      </div>

      {/* Search Bar & Multi-Select Filters */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs space-y-3">
        {/* Search Row */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by equipment name, Asset ID, brand, model, serial number..."
              className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#2563EB] focus:border-transparent text-xs text-gray-900"
            />
          </div>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700 shrink-0 select-none">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => {
                setShowArchived(e.target.checked);
                setCurrentPage(1);
              }}
              className="rounded border-gray-300 text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>Show Archived Items</span>
          </label>
        </div>

        {/* Dropdown Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1 text-gray-400 font-bold uppercase text-[10px]">
              <Filter className="w-3 h-3" /> Filter:
            </div>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#2563EB] font-medium text-gray-800"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>

            {/* Status Dropdown */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#2563EB] font-medium text-gray-800"
            >
              <option value="All">All Statuses</option>
              <option value="available">Available</option>
              <option value="assigned">Assigned / Loaned</option>
              <option value="maintenance">Maintenance</option>
              <option value="reserved">Reserved</option>
              <option value="retired">Retired / Archived</option>
            </select>

            {/* Condition Dropdown */}
            <select
              value={selectedCondition}
              onChange={(e) => {
                setSelectedCondition(e.target.value);
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#2563EB] font-medium text-gray-800"
            >
              <option value="All">All Conditions</option>
              <option value="excellent">Excellent</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="needs_maintenance">Needs Maintenance</option>
              <option value="damaged">Damaged</option>
            </select>

            {/* Location Dropdown */}
            {locations.length > 0 && (
              <select
                value={selectedLocation}
                onChange={(e) => {
                  setSelectedLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="px-3 py-1.5 border border-gray-200 rounded-xl bg-gray-50 focus:ring-2 focus:ring-[#2563EB] font-medium text-gray-800"
              >
                <option value="All">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
            )}
          </div>

          {/* Quick Sort Controls */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-gray-400 flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" /> Sort:
            </span>
            <button
              onClick={() => handleSort('name')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${sortBy === 'name' ? 'bg-blue-50 text-[#2563EB] font-bold' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Name {sortBy === 'name' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button
              onClick={() => handleSort('tag')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${sortBy === 'tag' ? 'bg-blue-50 text-[#2563EB] font-bold' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Asset ID {sortBy === 'tag' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button
              onClick={() => handleSort('value')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${sortBy === 'value' ? 'bg-blue-50 text-[#2563EB] font-bold' : 'text-gray-500 hover:bg-gray-100'}`}
            >
              Value {sortBy === 'value' ? (sortOrder === 'asc' ? '↑' : '↓') : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area: Table View vs Grid Cards View */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/80 text-[10px] uppercase text-gray-500 font-extrabold border-b border-gray-200">
                <tr>
                  <th className="px-4 py-3.5">Asset ID</th>
                  <th className="px-4 py-3.5">Equipment / Brand / Model</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Condition</th>
                  <th className="px-4 py-3.5">Location</th>
                  <th className="px-4 py-3.5">Warranty Expiry</th>
                  <th className="px-4 py-3.5 text-right">Cost ($)</th>
                  <th className="px-4 py-3.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="text-xs divide-y divide-gray-100">
                {paginatedEquipment.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-4 py-12 text-center text-gray-400">
                      No studio equipment found matching your filter criteria.
                    </td>
                  </tr>
                ) : (
                  paginatedEquipment.map((item) => (
                    <tr 
                      key={item.id}
                      onClick={() => setSelectedEquipmentItem(item)}
                      className="hover:bg-blue-50/20 transition-colors group cursor-pointer"
                    >
                      {/* Asset ID Tag & QR icon */}
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#2563EB]">
                        <div className="flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5 text-blue-400" />
                          <span>{item.tag}</span>
                        </div>
                      </td>

                      {/* Equipment Name, Brand, Model & Photo */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.imageUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=120&auto=format&fit=crop&q=60'}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="font-bold text-gray-900 group-hover:text-[#2563EB] transition-colors truncate">
                              {item.name}
                            </div>
                            <div className="text-[11px] text-gray-400 truncate">
                              {item.brand ? `${item.brand} • ` : ''}Model: {item.model} • <span className="font-mono">SN: {item.serialNumber}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="px-4 py-3.5 text-gray-600 font-medium">
                        {item.category}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5">
                        <Badge status={item.status} />
                      </td>

                      {/* Condition */}
                      <td className="px-4 py-3.5">
                        <Badge status={item.condition} size="sm" />
                      </td>

                      {/* Location */}
                      <td className="px-4 py-3.5 text-gray-600">
                        <div className="flex items-center gap-1 text-[11px]">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{item.location}</span>
                        </div>
                      </td>

                      {/* Warranty Expiry */}
                      <td className="px-4 py-3.5 text-gray-600">
                        <div className="flex items-center gap-1 text-[11px]">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{item.warrantyExpiry || 'N/A'}</span>
                        </div>
                      </td>

                      {/* Value / Purchase Cost */}
                      <td className="px-4 py-3.5 text-right font-bold text-gray-900 font-mono">
                        ${(item.value || 0).toLocaleString()}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 text-center" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={(e) => handleOpenQR(item, e)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="Generate QR Code"
                          >
                            <QrCode className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => setSelectedEquipmentItem(item)}
                            className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                            title="View Asset details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {isManager && (
                            <>
                              <button
                                onClick={(e) => handleEdit(item, e)}
                                className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors cursor-pointer"
                                title="Edit Equipment"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              <button
                                onClick={(e) => handleArchive(item, e)}
                                className="p-1.5 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                                title={item.archived ? "Unarchive" : "Archive"}
                              >
                                <Archive className="w-4 h-4" />
                              </button>

                              <button
                                onClick={(e) => handleDelete(item, e)}
                                className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                title="Delete Equipment"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {paginatedEquipment.length === 0 ? (
            <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-gray-200 text-gray-400 text-xs">
              No equipment found matching criteria.
            </div>
          ) : (
            paginatedEquipment.map((item) => (
              <div 
                key={item.id}
                onClick={() => setSelectedEquipmentItem(item)}
                className="bg-white rounded-2xl border border-gray-200 shadow-2xs hover:shadow-md hover:border-blue-400 transition-all cursor-pointer overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-video relative bg-gray-100 overflow-hidden">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&auto=format&fit=crop&q=80'}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <Badge status={item.status} />
                    </div>
                    <div className="absolute top-2.5 right-2.5 font-mono text-[10px] font-extrabold bg-white/90 backdrop-blur-xs text-[#2563EB] px-2 py-0.5 rounded-md border border-gray-200">
                      {item.tag}
                    </div>
                  </div>

                  <div className="p-4 space-y-2">
                    <h3 className="font-bold text-gray-900 text-sm group-hover:text-[#2563EB] transition-colors line-clamp-1">
                      {item.name}
                    </h3>

                    <div className="text-[11px] text-gray-500 space-y-1">
                      <div className="flex items-center justify-between">
                        <span>Category:</span>
                        <span className="font-semibold text-gray-700">{item.category}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Brand / Model:</span>
                        <span className="font-semibold text-gray-700 truncate max-w-[140px]">{item.brand || 'Std'} • {item.model}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Serial:</span>
                        <span className="font-mono text-gray-700 font-bold">{item.serialNumber}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Location:</span>
                        <span className="font-medium text-gray-700">{item.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between text-xs">
                  <div className="font-mono font-bold text-gray-900">
                    ${(item.value || 0).toLocaleString()}
                  </div>

                  <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={(e) => handleOpenQR(item, e)}
                      className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                      title="QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>
                    {isManager && (
                      <>
                        <button
                          onClick={(e) => handleEdit(item, e)}
                          className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg cursor-pointer"
                          title="Edit Equipment"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleArchive(item, e)}
                          className="p-1.5 text-gray-500 hover:text-amber-600 hover:bg-amber-50 rounded-lg cursor-pointer"
                          title={item.archived ? "Unarchive" : "Archive"}
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(item, e)}
                          className="p-1.5 text-gray-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                          title="Delete Equipment"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pagination Footer Controls */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2 text-gray-500 font-medium">
          <span>Showing</span>
          <span className="font-bold text-gray-900">
            {totalItems === 0 ? 0 : (validCurrentPage - 1) * pageSize + 1}
          </span>
          <span>to</span>
          <span className="font-bold text-gray-900">
            {Math.min(validCurrentPage * pageSize, totalItems)}
          </span>
          <span>of</span>
          <span className="font-bold text-gray-900">{totalItems}</span>
          <span>equipment items</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Items per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 border border-gray-200 rounded-lg bg-gray-50 text-xs font-semibold text-gray-800"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validCurrentPage === 1}
              className="p-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-gray-800 px-2">
              Page {validCurrentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validCurrentPage >= totalPages}
              className="p-1.5 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-gray-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-3 bg-rose-100 rounded-xl shrink-0">
                <Trash2 className="w-6 h-6 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base">Delete Equipment?</h3>
                <p className="text-xs text-gray-500">This action will remove the item permanently.</p>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs text-gray-700 space-y-1">
              <div>Equipment: <strong className="text-gray-900">{itemToDelete.name}</strong></div>
              <div>Asset Tag: <span className="font-mono font-bold text-blue-600">{itemToDelete.tag}</span></div>
              {itemToDelete.category && <div>Category: <span className="font-medium text-gray-800">{itemToDelete.category}</span></div>}
            </div>

            <p className="text-[11px] text-gray-500">
              This item will be deleted from Firestore and immediately updated across the Dashboard and Categories in real time.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setItemToDelete(null)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={async () => {
                  const targetId = itemToDelete.id;
                  setItemToDelete(null);
                  await deleteEquipmentItem(targetId);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer transition-colors flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirm Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
