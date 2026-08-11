import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  Mail, 
  Phone, 
  Calendar, 
  Briefcase, 
  Building2, 
  IdCard, 
  Edit3, 
  UserX, 
  UserCheck, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  PackageCheck, 
  ArrowRight,
  ShieldAlert,
  CheckCircle2,
  RefreshCw,
  Folder,
  Layers
} from 'lucide-react';
import { Employee, EmployeeStatus } from '../../types';
import { EmployeeModal } from '../modals/EmployeeModal';
import { Badge } from '../ui/Badge';

export const EmployeesView: React.FC = () => {
  const { employees, equipmentList, deactivateEmployee, deleteEmployee, setIsNewRequestModalOpen, setIsEmployeeModalOpen } = useApp();
  const { isManager } = useAuth();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedEmployeeToEdit, setSelectedEmployeeToEdit] = useState<Employee | null>(null);

  // Extract unique departments for filter dropdown
  const departmentsList = useMemo(() => {
    const depts = new Set<string>();
    employees.forEach((e) => {
      if (e.department) depts.add(e.department);
    });
    return Array.from(depts).sort();
  }, [employees]);

  // Filtered Employees
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      // Search match
      const q = search.toLowerCase().trim();
      const empIdStr = (emp.employeeId || emp.id || '').toLowerCase();
      const nameStr = emp.name.toLowerCase();
      const emailStr = emp.email.toLowerCase();
      const phoneStr = (emp.phone || '').toLowerCase();
      const deptStr = emp.department.toLowerCase();
      const roleStr = (emp.role || emp.designation || '').toLowerCase();

      const matchesSearch = !q || (
        empIdStr.includes(q) ||
        nameStr.includes(q) ||
        emailStr.includes(q) ||
        phoneStr.includes(q) ||
        deptStr.includes(q) ||
        roleStr.includes(q)
      );

      // Department Filter
      const matchesDept = departmentFilter === 'all' || emp.department === departmentFilter;

      // Status Filter
      const matchesStatus = statusFilter === 'all' || emp.status === statusFilter;

      return matchesSearch && matchesDept && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  // Pagination Calculations
  const totalItems = filteredEmployees.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));

  // Ensure valid current page
  const validCurrentPage = Math.min(currentPage, totalPages);
  
  const paginatedEmployees = useMemo(() => {
    const startIdx = (validCurrentPage - 1) * itemsPerPage;
    return filteredEmployees.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredEmployees, validCurrentPage, itemsPerPage]);

  // Handlers
  const handleOpenAddModal = () => {
    setSelectedEmployeeToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedEmployeeToEdit(emp);
    setIsModalOpen(true);
  };

  const handleToggleDeactivate = async (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    const newStatus = emp.status === 'inactive' ? 'active' : 'inactive';
    await deactivateEmployee(emp.id, newStatus);
  };

  const handleDelete = async (emp: Employee, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteEmployee(emp.id);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Users className="w-5 h-5 text-[#2563EB]" />
              Studio Crew & Employee Management
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-blue-50 text-[#2563EB] border border-blue-200">
              {employees.length} Members
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            Directory of camera operators, DITs, sound mixers, gaffers, and studio technical crew.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {isManager && (
            <button
              onClick={() => setIsEmployeeModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-[#2563EB] hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Employee</span>
            </button>
          )}

          <button
            onClick={() => setIsNewRequestModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
          >
            <PackageCheck className="w-4 h-4 text-[#2563EB]" />
            <span>Assign Equipment</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Total Staff</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">{employees.length} Crew</div>
            <div className="text-[11px] text-blue-600 font-semibold mt-1">Registered personnel</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Active / On Set</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">
              {employees.filter((e) => e.status === 'active' || e.status === 'on_set').length} Active
            </div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">Ready for gear checkout</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Deactivated</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">
              {employees.filter((e) => e.status === 'inactive').length} Inactive
            </div>
            <div className="text-[11px] text-rose-600 font-semibold mt-1">Access restricted</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
            <UserX className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase font-bold text-gray-400">Gear Assignments</div>
            <div className="text-xl font-black text-gray-900 mt-0.5">
              {equipmentList.filter((e) => e.assignedToName).length} Loans
            </div>
            <div className="text-[11px] text-indigo-600 font-semibold mt-1">Active hardware loans</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <PackageCheck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Controls: Search, Filters & Items Per Page */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search by Employee ID (e.g. EMP-101), Name, Email, Phone, Department, Designation..."
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl bg-gray-50 focus:bg-white focus:ring-2 focus:ring-[#2563EB] text-xs text-gray-900 font-medium"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
          {/* Department Filter */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700">
            <Building2 className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-500">Dept:</span>
            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent font-bold text-gray-900 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Departments</option>
              {departmentsList.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <span className="font-semibold text-gray-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent font-bold text-gray-900 focus:outline-hidden cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="on_set">On Set</option>
              <option value="offsite">Offsite</option>
              <option value="on_leave">On Leave</option>
              <option value="inactive">Inactive / Deactivated</option>
            </select>
          </div>

          {/* Items Per Page Select */}
          <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-xl px-3 py-1.5 text-xs text-gray-700">
            <span className="font-semibold text-gray-500">Per Page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-transparent font-bold text-gray-900 focus:outline-hidden cursor-pointer"
            >
              <option value={6}>6</option>
              <option value={9}>9</option>
              <option value={12}>12</option>
              <option value={24}>24</option>
            </select>
          </div>
        </div>
      </div>

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {paginatedEmployees.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-2xl border border-gray-200 text-gray-400 text-xs">
            No employees found matching your search or filter parameters.
          </div>
        ) : (
          paginatedEmployees.map((emp) => {
            // Calculate active assigned gear for this employee
            const assignedGear = equipmentList.filter(
              (e) => e.assignedTo === emp.id || e.assignedToName === emp.name
            );

            const isInactive = emp.status === 'inactive';

            return (
              <div
                key={emp.id}
                className={`bg-white rounded-2xl border p-5 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col justify-between ${
                  isInactive ? 'border-rose-200 bg-rose-50/20 opacity-80' : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div>
                  {/* Top Card Row: Avatar, Badge ID, Status & Manager Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {/* Avatar Image or Initials */}
                      <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#2563EB] flex items-center justify-center font-bold text-sm border-2 border-white shadow-xs overflow-hidden shrink-0">
                        {emp.avatar && emp.avatar.startsWith('http') ? (
                          <img src={emp.avatar} alt={emp.name} className="w-full h-full object-cover" />
                        ) : (
                          <span>{emp.avatar || emp.name.slice(0, 2).toUpperCase()}</span>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-gray-900 text-base">{emp.name}</h3>
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 bg-blue-50 text-[#2563EB] rounded border border-blue-100">
                            {emp.employeeId || emp.id}
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-[#2563EB] flex items-center gap-1 mt-0.5">
                          <Briefcase className="w-3.5 h-3.5 text-blue-500" /> {emp.role || emp.designation || 'Staff'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <Badge status={emp.status} />

                      {/* Manager Controls */}
                      {isManager && (
                        <div className="flex items-center gap-1 bg-gray-50 rounded-lg p-0.5 border border-gray-200">
                          <button
                            onClick={(e) => handleOpenEditModal(emp, e)}
                            className="p-1 text-gray-500 hover:text-blue-600 hover:bg-white rounded transition-colors cursor-pointer"
                            title="Edit Employee"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={(e) => handleToggleDeactivate(emp, e)}
                            className={`p-1 rounded transition-colors cursor-pointer ${
                              isInactive 
                                ? 'text-emerald-600 hover:bg-emerald-50' 
                                : 'text-amber-600 hover:bg-amber-50'
                            }`}
                            title={isInactive ? 'Activate Employee' : 'Deactivate Employee'}
                          >
                            {isInactive ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
                          </button>

                          <button
                            onClick={(e) => handleDelete(emp, e)}
                            className="p-1 text-gray-400 hover:text-rose-600 hover:bg-white rounded transition-colors cursor-pointer"
                            title="Delete Employee"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Details Strip */}
                  <div className="mt-4 pt-3 border-t border-gray-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-gray-600">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Building2 className="w-3.5 h-3.5 text-gray-400" /> Department:
                      </span>
                      <strong className="text-gray-900 font-semibold">{emp.department}</strong>
                    </div>

                    <div className="flex items-center justify-between text-gray-600">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Mail className="w-3.5 h-3.5 text-gray-400" /> Email:
                      </span>
                      <span className="font-medium text-gray-800 truncate max-w-[180px]">{emp.email}</span>
                    </div>

                    <div className="flex items-center justify-between text-gray-600">
                      <span className="flex items-center gap-1.5 text-gray-500">
                        <Phone className="w-3.5 h-3.5 text-gray-400" /> Phone:
                      </span>
                      <span className="font-mono text-gray-800">{emp.phone}</span>
                    </div>
                  </div>

                  {/* Active Equipment loans Callout Box */}
                  <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-200/80 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-extrabold text-gray-800 flex items-center gap-1.5">
                        <PackageCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>Assigned Gear:</span>
                      </span>
                      <span className="font-mono font-bold text-xs bg-white text-[#2563EB] px-2 py-0.5 rounded border border-gray-200 shadow-2xs">
                        {assignedGear.length} Items
                      </span>
                    </div>

                    {assignedGear.length === 0 ? (
                      <div className="text-gray-400 text-[11px] italic">No hardware currently checked out.</div>
                    ) : (
                      <div className="space-y-1.5 pt-1">
                        {assignedGear.slice(0, 3).map((item) => (
                          <div key={item.id} className="text-[11px] font-medium text-gray-800 flex items-center justify-between bg-white px-2 py-1 rounded border border-gray-100">
                            <span className="truncate max-w-[180px]">{item.name}</span>
                            <span className="font-mono text-[10px] font-bold text-[#2563EB]">
                              {item.tag}
                            </span>
                          </div>
                        ))}
                        {assignedGear.length > 3 && (
                          <div className="text-[10px] text-gray-500 font-semibold text-right">
                            +{assignedGear.length - 3} more assigned
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-400 text-[11px] flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-gray-400" /> Joined {emp.joinedDate}
                  </span>
                  
                  <button
                    onClick={() => setIsNewRequestModalOpen(true)}
                    className="text-[#2563EB] hover:text-blue-700 font-semibold text-xs cursor-pointer flex items-center gap-1"
                  >
                    <span>Assign Gear</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination Footer */}
      {totalItems > 0 && (
        <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-gray-500 font-medium">
            Showing <strong className="text-gray-900">{(validCurrentPage - 1) * itemsPerPage + 1}</strong> to{' '}
            <strong className="text-gray-900">{Math.min(validCurrentPage * itemsPerPage, totalItems)}</strong> of{' '}
            <strong className="text-gray-900">{totalItems}</strong> staff members
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={validCurrentPage === 1}
              className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent text-gray-700 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-8 h-8 rounded-lg font-bold text-xs cursor-pointer transition-colors ${
                  pageNum === validCurrentPage
                    ? 'bg-[#2563EB] text-white shadow-2xs'
                    : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200'
                }`}
              >
                {pageNum}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={validCurrentPage === totalPages}
              className="p-1.5 border border-gray-200 rounded-lg hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent text-gray-700 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Employee Modal */}
      <EmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        employeeToEdit={selectedEmployeeToEdit}
      />
    </div>
  );
};
