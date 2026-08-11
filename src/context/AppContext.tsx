import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  PageTab, 
  EquipmentItem, 
  Category, 
  Employee, 
  EmployeeStatus,
  EquipmentRequest, 
  Assignment, 
  ReturnRecord, 
  ActivityLog, 
  ToastMessage,
  EquipmentStatus,
  RequestStatus,
  EquipmentCondition,
  AppNotification,
  NotificationType,
  NotificationTarget
} from '../types';
import { 
  MOCK_CATEGORIES, 
  MOCK_EQUIPMENT, 
  MOCK_EMPLOYEES, 
  MOCK_REQUESTS, 
  MOCK_ASSIGNMENTS, 
  MOCK_RETURNS, 
  MOCK_ACTIVITY_LOGS,
  MOCK_NOTIFICATIONS
} from '../data/mockData';
import { 
  db, 
  auth, 
  collection, 
  onSnapshot, 
  setDoc, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  getDocs,
  query,
  where,
  handleFirestoreError, 
  OperationType 
} from '../lib/firebase';

interface AppContextType {
  currentTab: PageTab;
  setCurrentTab: (tab: PageTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  
  // Data State
  equipmentList: EquipmentItem[];
  categories: Category[];
  employees: Employee[];
  requests: EquipmentRequest[];
  assignments: Assignment[];
  returns: ReturnRecord[];
  activityLogs: ActivityLog[];
  notifications: AppNotification[];
  isFirestoreConnected: boolean;
  
  // Modals & UI controls
  isNewEquipmentModalOpen: boolean;
  setIsNewEquipmentModalOpen: (open: boolean) => void;
  isNewRequestModalOpen: boolean;
  setIsNewRequestModalOpen: (open: boolean) => void;
  isProcessReturnModalOpen: boolean;
  setIsProcessReturnModalOpen: (open: boolean) => void;
  isEmployeeModalOpen: boolean;
  setIsEmployeeModalOpen: (open: boolean) => void;
  editingEmployee: Employee | null;
  setEditingEmployee: (emp: Employee | null) => void;
  isNotificationHistoryModalOpen: boolean;
  setIsNotificationHistoryModalOpen: (open: boolean) => void;
  selectedEquipmentItem: EquipmentItem | null;
  setSelectedEquipmentItem: (item: EquipmentItem | null) => void;
  editingEquipmentItem: EquipmentItem | null;
  setEditingEquipmentItem: (item: EquipmentItem | null) => void;
  qrModalItem: EquipmentItem | null;
  setQrModalItem: (item: EquipmentItem | null) => void;
  
  // Actions
  addEquipmentItem: (item: Omit<EquipmentItem, 'id'>) => Promise<void>;
  updateEquipmentItem: (id: string, updates: Partial<EquipmentItem>) => Promise<void>;
  deleteEquipmentItem: (id: string) => Promise<void>;
  archiveEquipmentItem: (id: string, archiveStatus?: boolean) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (id: string, updates: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addEmployee: (employee: Omit<Employee, 'id'>) => Promise<void>;
  updateEmployee: (id: string, updates: Partial<Employee>) => Promise<void>;
  deactivateEmployee: (id: string, newStatus?: EmployeeStatus) => Promise<void>;
  deleteEmployee: (id: string) => Promise<void>;
  addEquipmentRequest: (req: Omit<EquipmentRequest, 'id' | 'requestCode' | 'requestedAt' | 'status'>) => Promise<void>;
  updateRequestStatus: (requestId: string, status: RequestStatus, comments?: string) => Promise<void>;
  processReturnItem: (data: { equipmentId: string; condition: EquipmentCondition; notes: string; employeeName: string }) => Promise<void>;
  
  // Notification Actions
  addNotification: (notifData: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  markAllNotificationsAsRead: (targetRole?: NotificationTarget) => Promise<void>;
  clearNotifications: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  sendReturnReminder: (assignmentId: string) => Promise<void>;

  // Toasts
  toasts: ToastMessage[];
  showToast: (title: string, message: string, type?: 'success' | 'error' | 'info') => void;
  removeToast: (id: string) => void;
}

const loadStorage = <T,>(key: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as unknown as T;
      }
    }
  } catch (err) {
    console.warn("Failed to parse localStorage key", key, err);
  }
  return fallback;
};

const saveStorage = (key: string, data: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn("Failed to save to localStorage key", key, err);
  }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { userProfile, user } = useAuth();
  const activeStudioId = userProfile?.studioId || (userProfile?.role === 'Studio Manager' ? userProfile?.uid : undefined) || user?.uid || 'default_studio';

  const [currentTab, setCurrentTab] = useState<PageTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [equipmentList, setEquipmentList] = useState<EquipmentItem[]>(() => loadStorage(`studiotrack_equipment_${activeStudioId}`, MOCK_EQUIPMENT.map(e => ({ ...e, studioId: activeStudioId }))));
  const [categories, setCategories] = useState<Category[]>(() => loadStorage(`studiotrack_categories_${activeStudioId}`, MOCK_CATEGORIES.map(c => ({ ...c, studioId: activeStudioId }))));
  const [employees, setEmployees] = useState<Employee[]>(() => loadStorage(`studiotrack_employees_${activeStudioId}`, MOCK_EMPLOYEES.map(emp => ({ ...emp, studioId: activeStudioId }))));
  const [requests, setRequests] = useState<EquipmentRequest[]>(() => loadStorage(`studiotrack_requests_${activeStudioId}`, MOCK_REQUESTS.map(r => ({ ...r, studioId: activeStudioId }))));
  const [assignments, setAssignments] = useState<Assignment[]>(() => loadStorage(`studiotrack_assignments_${activeStudioId}`, MOCK_ASSIGNMENTS.map(a => ({ ...a, studioId: activeStudioId }))));
  const [returns, setReturns] = useState<ReturnRecord[]>(() => loadStorage(`studiotrack_returns_${activeStudioId}`, MOCK_RETURNS.map(ret => ({ ...ret, studioId: activeStudioId }))));
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => loadStorage(`studiotrack_activity_logs_${activeStudioId}`, MOCK_ACTIVITY_LOGS.map(log => ({ ...log, studioId: activeStudioId }))));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadStorage(`studiotrack_notifications_${activeStudioId}`, MOCK_NOTIFICATIONS.map(n => ({ ...n, studioId: activeStudioId }))));
  const [isFirestoreConnected, setIsFirestoreConnected] = useState(false);

  // Sync to localStorage
  useEffect(() => { saveStorage(`studiotrack_equipment_${activeStudioId}`, equipmentList); }, [equipmentList, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_categories_${activeStudioId}`, categories); }, [categories, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_employees_${activeStudioId}`, employees); }, [employees, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_requests_${activeStudioId}`, requests); }, [requests, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_assignments_${activeStudioId}`, assignments); }, [assignments, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_returns_${activeStudioId}`, returns); }, [returns, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_activity_logs_${activeStudioId}`, activityLogs); }, [activityLogs, activeStudioId]);
  useEffect(() => { saveStorage(`studiotrack_notifications_${activeStudioId}`, notifications); }, [notifications, activeStudioId]);
  
  // Modal states
  const [isNewEquipmentModalOpen, setIsNewEquipmentModalOpen] = useState(false);
  const [isNewRequestModalOpen, setIsNewRequestModalOpen] = useState(false);
  const [isProcessReturnModalOpen, setIsProcessReturnModalOpen] = useState(false);
  const [isEmployeeModalOpen, setIsEmployeeModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [isNotificationHistoryModalOpen, setIsNotificationHistoryModalOpen] = useState(false);
  const [selectedEquipmentItem, setSelectedEquipmentItem] = useState<EquipmentItem | null>(null);
  const [editingEquipmentItem, setEditingEquipmentItem] = useState<EquipmentItem | null>(null);
  const [qrModalItem, setQrModalItem] = useState<EquipmentItem | null>(null);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (title: string, message: string, type: 'success' | 'error' | 'info' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Firestore Real-time Listeners with Studio Scoping & Auto-Seeding
  useEffect(() => {
    if (!activeStudioId) return;

    // 1. Equipment Listener
    const eqQuery = query(collection(db, 'equipment'), where('studioId', '==', activeStudioId));
    const unsubEquipment = onSnapshot(
      eqQuery,
      (snapshot) => {
        setIsFirestoreConnected(true);
        const seedKey = `studiotrack_eq_seeded_${activeStudioId}`;
        const hasBeenSeeded = localStorage.getItem(seedKey) === 'true';

        if (snapshot.empty) {
          if (!hasBeenSeeded) {
            const currentLocal = MOCK_EQUIPMENT.map((item) => ({
              ...item,
              id: `${activeStudioId}_${item.id}`,
              studioId: activeStudioId
            }));
            setEquipmentList(currentLocal);
            localStorage.setItem(seedKey, 'true');
            currentLocal.forEach(async (item) => {
              try {
                await setDoc(doc(db, 'equipment', item.id), item);
              } catch (err) {
                console.warn("Seeding equipment:", err);
              }
            });
          } else {
            setEquipmentList([]);
          }
        } else {
          localStorage.setItem(seedKey, 'true');
          const items: EquipmentItem[] = [];
          snapshot.forEach((d) => items.push({ ...d.data(), id: d.id } as EquipmentItem));
          setEquipmentList(items);
        }
      },
      (error) => {
        console.warn('Equipment listener notice:', error);
      }
    );

    // 2. Requests Listener
    const reqQuery = query(collection(db, 'requests'), where('studioId', '==', activeStudioId));
    const unsubRequests = onSnapshot(
      reqQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_REQUESTS.map((req) => ({
            ...req,
            id: `${activeStudioId}_${req.id}`,
            studioId: activeStudioId
          }));
          setRequests(currentLocal);
          currentLocal.forEach(async (req) => {
            try {
              await setDoc(doc(db, 'requests', req.id), req);
            } catch (err) {
              console.warn("Seeding request:", err);
            }
          });
        } else {
          const reqs: EquipmentRequest[] = [];
          snapshot.forEach((d) => reqs.push({ ...d.data(), id: d.id } as EquipmentRequest));
          setRequests(reqs);
        }
      },
      (error) => {
        console.warn('Requests listener notice:', error);
      }
    );

    // 3. Activity Logs Listener
    const logsQuery = query(collection(db, 'activity_logs'), where('studioId', '==', activeStudioId));
    const unsubLogs = onSnapshot(
      logsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_ACTIVITY_LOGS.map((log) => ({
            ...log,
            id: `${activeStudioId}_${log.id}`,
            studioId: activeStudioId
          }));
          setActivityLogs(currentLocal);
          currentLocal.forEach(async (log) => {
            try {
              await setDoc(doc(db, 'activity_logs', log.id), log);
            } catch (err) {
              console.warn("Seeding log:", err);
            }
          });
        } else {
          const logs: ActivityLog[] = [];
          snapshot.forEach((d) => logs.push({ ...d.data(), id: d.id } as ActivityLog));
          setActivityLogs(logs);
        }
      },
      (error) => {
        console.warn('Activity logs listener notice:', error);
      }
    );

    // 4. Returns Listener
    const returnsQuery = query(collection(db, 'returns'), where('studioId', '==', activeStudioId));
    const unsubReturns = onSnapshot(
      returnsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_RETURNS.map((ret) => ({
            ...ret,
            id: `${activeStudioId}_${ret.id}`,
            studioId: activeStudioId
          }));
          setReturns(currentLocal);
          currentLocal.forEach(async (ret) => {
            try {
              await setDoc(doc(db, 'returns', ret.id), ret);
            } catch (err) {
              console.warn("Seeding return:", err);
            }
          });
        } else {
          const rets: ReturnRecord[] = [];
          snapshot.forEach((d) => rets.push({ ...d.data(), id: d.id } as ReturnRecord));
          setReturns(rets);
        }
      },
      (error) => {
        console.warn('Returns listener notice:', error);
      }
    );

    // 5. Categories Listener
    const catsQuery = query(collection(db, 'categories'), where('studioId', '==', activeStudioId));
    const unsubCategories = onSnapshot(
      catsQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_CATEGORIES.map((cat) => ({
            ...cat,
            id: `${activeStudioId}_${cat.id}`,
            studioId: activeStudioId
          }));
          setCategories(currentLocal);
          currentLocal.forEach(async (cat) => {
            try {
              await setDoc(doc(db, 'categories', cat.id), cat);
            } catch (err) {
              console.warn("Seeding category:", err);
            }
          });
        } else {
          const cats: Category[] = [];
          snapshot.forEach((d) => cats.push({ ...d.data(), id: d.id } as Category));
          setCategories(cats);
        }
      },
      (error) => {
        console.warn('Categories listener notice:', error);
      }
    );

    // 6. Employees Listener
    const empQuery = query(collection(db, 'employees'), where('studioId', '==', activeStudioId));
    const unsubEmployees = onSnapshot(
      empQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_EMPLOYEES.map((emp) => ({
            ...emp,
            id: `${activeStudioId}_${emp.id}`,
            studioId: activeStudioId
          }));
          setEmployees(currentLocal);
          currentLocal.forEach(async (emp) => {
            try {
              await setDoc(doc(db, 'employees', emp.id), emp);
            } catch (err) {
              console.warn("Seeding employee:", err);
            }
          });
        } else {
          const emps: Employee[] = [];
          snapshot.forEach((d) => emps.push({ ...d.data(), id: d.id } as Employee));
          setEmployees(emps);
        }
      },
      (error) => {
        console.warn('Employees listener notice:', error);
      }
    );

    // 7. Notifications Listener
    const notifQuery = query(collection(db, 'notifications'), where('studioId', '==', activeStudioId));
    const unsubNotifications = onSnapshot(
      notifQuery,
      (snapshot) => {
        if (snapshot.empty) {
          const currentLocal = MOCK_NOTIFICATIONS.map((notif) => ({
            ...notif,
            id: `${activeStudioId}_${notif.id}`,
            studioId: activeStudioId
          }));
          setNotifications(currentLocal);
          currentLocal.forEach(async (notif) => {
            try {
              await setDoc(doc(db, 'notifications', notif.id), notif);
            } catch (err) {
              console.warn("Seeding notification:", err);
            }
          });
        } else {
          const notifs: AppNotification[] = [];
          snapshot.forEach((d) => notifs.push({ ...d.data(), id: d.id } as AppNotification));
          setNotifications(notifs);
        }
      },
      (error) => {
        console.warn('Notifications listener notice:', error);
      }
    );

    return () => {
      unsubEquipment();
      unsubRequests();
      unsubLogs();
      unsubReturns();
      unsubCategories();
      unsubEmployees();
      unsubNotifications();
    };
  }, [activeStudioId]);

  // Add equipment
  const addEquipmentItem = async (itemData: Omit<EquipmentItem, 'id'>) => {
    const newId = `eq_${activeStudioId}_${Date.now().toString().slice(-6)}`;
    const newItem: EquipmentItem = {
      ...itemData,
      id: newId,
      studioId: activeStudioId
    };

    // Optimistically update local state immediately
    setEquipmentList((prev) => [newItem, ...prev.filter((i) => i.id !== newId)]);

    try {
      await setDoc(doc(db, 'equipment', newId), newItem);
    } catch (err) {
      console.error("Firestore equipment write error, preserved in local state:", err);
    }

    // Add activity log
    const newLog: ActivityLog = {
      id: `act_${activeStudioId}_${Date.now()}`,
      studioId: activeStudioId,
      type: 'registration',
      title: 'New Item Registered',
      equipmentName: newItem.name,
      actorName: auth.currentUser?.displayName || 'Studio Manager',
      timestamp: 'Just now',
      statusBadge: 'Added',
      statusColor: 'green'
    };

    setActivityLogs((prev) => [newLog, ...prev]);

    try {
      await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
    } catch (err) {
      console.error("Error writing activity log:", err);
    }

    // Update category total items in state
    setCategories((prev) =>
      prev.map((c) =>
        c.name === newItem.category ? { ...c, totalItems: c.totalItems + 1, activeItems: c.activeItems + 1, totalValue: c.totalValue + newItem.value } : c
      )
    );

    showToast('Equipment Registered', `${newItem.name} (${newItem.tag}) saved successfully.`);
  };

  // Update Equipment
  const updateEquipmentItem = async (id: string, updates: Partial<EquipmentItem>) => {
    const existing = equipmentList.find((e) => e.id === id);
    if (!existing) return;

    const updatedItem = { ...existing, ...updates };

    // Optimistically update local state
    setEquipmentList((prev) => prev.map((item) => (item.id === id ? updatedItem : item)));

    try {
      await setDoc(doc(db, 'equipment', id), updatedItem, { merge: true });
    } catch (err) {
      console.error("Firestore equipment update error, preserved in local state:", err);
    }

    // Log action
    const log: ActivityLog = {
      id: `act-${Date.now()}`,
      type: 'registration',
      title: 'Equipment Updated',
      equipmentName: updatedItem.name,
      actorName: auth.currentUser?.displayName || 'Studio Manager',
      timestamp: 'Just now',
      statusBadge: 'Updated',
      statusColor: 'blue'
    };

    setActivityLogs((prev) => [log, ...prev]);

    try {
      await setDoc(doc(db, 'activity_logs', log.id), log);
    } catch (e) {
      console.error('Error logging update:', e);
    }

    showToast('Equipment Updated', `${updatedItem.name} updated successfully.`);
  };

  // Delete Equipment
  const deleteEquipmentItem = async (id: string) => {
    const target = equipmentList.find((e) => e.id === id);
    const itemName = target ? target.name : id;

    // 1. Optimistically update equipmentList
    setEquipmentList((prev) => prev.filter((item) => item.id !== id));

    // 2. Clear any active assignments linked to this deleted item
    setAssignments((prev) => prev.filter((a) => a.equipmentId !== id));

    // 3. Delete from Firestore directly
    try {
      await deleteDoc(doc(db, 'equipment', id));
    } catch (err) {
      console.warn("Firestore delete execution error (removed from local state):", err);
    }

    // 4. Update category statistics in state
    if (target) {
      setCategories((prev) =>
        prev.map((c) => {
          if (c.name === target.category) {
            const newTotal = Math.max(0, c.totalItems - 1);
            const isActive = target.status === 'available';
            const newActive = isActive ? Math.max(0, c.activeItems - 1) : c.activeItems;
            const newValue = Math.max(0, c.totalValue - (target.value || 0));
            return {
              ...c,
              totalItems: newTotal,
              activeItems: Math.min(newTotal, newActive),
              totalValue: newValue
            };
          }
          return c;
        })
      );
    }

    showToast('Equipment Deleted', `${itemName} removed from inventory.`, 'info');
  };

  // Archive Equipment (set status to retired / set archived boolean)
  const archiveEquipmentItem = async (id: string, archiveStatus = true) => {
    const target = equipmentList.find((e) => e.id === id);
    if (!target) return;

    const updates: Partial<EquipmentItem> = {
      archived: archiveStatus,
      status: archiveStatus ? 'retired' : 'available'
    };

    setEquipmentList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );

    try {
      await setDoc(doc(db, 'equipment', id), updates, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `equipment/${id}`);
    }

    showToast(
      archiveStatus ? 'Equipment Archived' : 'Equipment Unarchived',
      `${target.name} has been ${archiveStatus ? 'archived and retired' : 'restored to available status'}.`
    );
  };

  // Add Category
  const addCategory = async (categoryData: Omit<Category, 'id'>) => {
    const newId = `cat_${activeStudioId}_${Date.now().toString().slice(-6)}`;
    const newCategory: Category = {
      ...categoryData,
      id: newId,
      studioId: activeStudioId
    };

    setCategories((prev) => [...prev.filter(c => c.id !== newId), newCategory]);

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'categories', newId), newCategory);
      }
    } catch (err) {
      console.error("Firestore category write error:", err);
    }

    showToast('Category Created', `${newCategory.name} category has been created successfully.`);
  };

  // Update Category
  const updateCategory = async (id: string, updates: Partial<Category>) => {
    const existing = categories.find((c) => c.id === id);
    if (!existing) return;

    const updated = { ...existing, ...updates };

    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'categories', id), updated, { merge: true });
      }
    } catch (err) {
      console.error("Firestore category update error:", err);
    }

    showToast('Category Updated', `${updated.name} updated successfully.`);
  };

  // Delete Category
  const deleteCategory = async (id: string) => {
    const target = categories.find((c) => c.id === id);
    const catName = target ? target.name : 'Category';

    setCategories((prev) => prev.filter((c) => c.id !== id));

    try {
      if (auth.currentUser) {
        await deleteDoc(doc(db, 'categories', id));
      }
    } catch (err) {
      console.error("Firestore category delete error:", err);
    }

    showToast('Category Deleted', `${catName} removed.`, 'info');
  };

  // Add Employee
  const addEmployee = async (employeeData: Omit<Employee, 'id'>) => {
    const nextNum = (employees.length + 1).toString().padStart(3, '0');
    const newId = `emp_${activeStudioId}_${Date.now().toString().slice(-6)}`;
    const empCode = employeeData.employeeId || `EMP-${nextNum}`;

    const newEmp: Employee = {
      ...employeeData,
      id: newId,
      studioId: activeStudioId,
      employeeId: empCode,
      role: employeeData.role || employeeData.designation || 'Staff',
      designation: employeeData.designation || employeeData.role || 'Staff',
      joinedDate: employeeData.joinedDate || new Date().toISOString().split('T')[0]
    };

    setEmployees((prev) => [...prev.filter(e => e.id !== newId), newEmp]);

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'employees', newId), newEmp);

        // Sync with existing registered user if they signed up with this email
        if (newEmp.email) {
          const userQuery = query(collection(db, 'users'), where('email', '==', newEmp.email.toLowerCase().trim()));
          const userSnap = await getDocs(userQuery);
          userSnap.forEach(async (uDoc) => {
            await setDoc(doc(db, 'users', uDoc.id), {
              role: 'Employee',
              studioId: activeStudioId,
              department: newEmp.department,
              displayName: newEmp.name,
              subscriptionStatus: 'subscribed'
            }, { merge: true });
          });
        }
      }
    } catch (err) {
      console.error("Firestore employee write error:", err);
    }

    showToast('Employee Added', `${newEmp.name} (${newEmp.employeeId}) added and synced to studio directory.`);
  };

  // Update Employee
  const updateEmployee = async (id: string, updates: Partial<Employee>) => {
    const existing = employees.find((e) => e.id === id);
    if (!existing) return;

    const updated = { 
      ...existing, 
      ...updates,
      role: updates.role || updates.designation || existing.role,
      designation: updates.designation || updates.role || existing.designation || existing.role
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'employees', id), updated, { merge: true });
      } else {
        setEmployees((prev) => prev.map((e) => (e.id === id ? updated : e)));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `employees/${id}`);
    }

    showToast('Employee Updated', `${updated.name}'s profile has been updated.`);
  };

  // Deactivate / Change Employee Status
  const deactivateEmployee = async (id: string, newStatus: EmployeeStatus = 'inactive') => {
    const existing = employees.find((e) => e.id === id);
    if (!existing) return;

    const updates = { status: newStatus };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'employees', id), updates, { merge: true });
      } else {
        setEmployees((prev) => prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e)));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `employees/${id}`);
    }

    const toastMsg = newStatus === 'inactive' 
      ? `${existing.name} has been deactivated.`
      : `${existing.name}'s status changed to ${newStatus}.`;

    showToast('Employee Status Updated', toastMsg, newStatus === 'inactive' ? 'info' : 'success');
  };

  // Delete Employee
  const deleteEmployee = async (id: string) => {
    const target = employees.find((e) => e.id === id);
    const empName = target ? target.name : 'Employee';

    try {
      if (auth.currentUser) {
        await deleteDoc(doc(db, 'employees', id));
      }
      setEmployees((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `employees/${id}`);
    }

    showToast('Employee Removed', `${empName} removed from directory.`, 'info');
  };

  // --- Notification Actions ---
  const addNotification = async (notifData: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    const id = `notif_${activeStudioId}_${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newNotif: AppNotification = {
      ...notifData,
      id,
      studioId: activeStudioId,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'notifications', id), newNotif);
      } else {
        setNotifications((prev) => [newNotif, ...prev]);
      }
    } catch (err) {
      console.error('Error adding notification:', err);
      setNotifications((prev) => [newNotif, ...prev]);
    }
  };

  const markNotificationAsRead = async (id: string) => {
    try {
      if (auth.currentUser) {
        await updateDoc(doc(db, 'notifications', id), { read: true });
      }
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    }
  };

  const markAllNotificationsAsRead = async (targetRole?: NotificationTarget) => {
    try {
      if (auth.currentUser) {
        const querySnapshot = await getDocs(collection(db, 'notifications'));
        querySnapshot.forEach(async (d) => {
          const notif = d.data() as AppNotification;
          if (!targetRole || notif.targetRole === targetRole || notif.targetRole === 'all') {
            await updateDoc(doc(db, 'notifications', d.id), { read: true });
          }
        });
      }
      setNotifications((prev) =>
        prev.map((n) =>
          !targetRole || n.targetRole === targetRole || n.targetRole === 'all'
            ? { ...n, read: true }
            : n
        )
      );
    } catch (err) {
      setNotifications((prev) =>
        prev.map((n) =>
          !targetRole || n.targetRole === targetRole || n.targetRole === 'all'
            ? { ...n, read: true }
            : n
        )
      );
    }
  };

  const clearNotifications = async () => {
    try {
      if (auth.currentUser) {
        const snapshot = await getDocs(collection(db, 'notifications'));
        snapshot.forEach(async (d) => {
          await deleteDoc(doc(db, 'notifications', d.id));
        });
      }
      setNotifications([]);
    } catch (err) {
      setNotifications([]);
    }
    showToast('Notifications Cleared', 'All notification history was cleared.', 'info');
  };

  const deleteNotification = async (id: string) => {
    try {
      if (auth.currentUser) {
        await deleteDoc(doc(db, 'notifications', id));
      }
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  };

  const sendReturnReminder = async (assignmentId: string) => {
    const asgn = assignments.find((a) => a.id === assignmentId || a.assignmentCode === assignmentId);
    if (!asgn) {
      showToast('Assignment Not Found', 'Could not locate matching equipment assignment.', 'error');
      return;
    }

    await addNotification({
      type: 'return_reminder',
      targetRole: 'employee',
      recipientEmployeeId: asgn.employeeId,
      recipientName: asgn.employeeName,
      title: '⏰ Return Reminder Sent',
      message: `Friendly reminder: ${asgn.equipmentName} (${asgn.equipmentTag}) is due for return on ${asgn.expectedReturnDate}.`,
      linkTab: 'assignments',
      relatedId: asgn.assignmentCode,
      severity: 'info'
    });

    showToast(
      'Return Reminder Sent',
      `Sent return reminder notification to ${asgn.employeeName} for ${asgn.equipmentName}.`,
      'success'
    );
  };

  // Add request
  const addEquipmentRequest = async (reqData: Omit<EquipmentRequest, 'id' | 'requestCode' | 'requestedAt' | 'status'>) => {
    const rqNum = Math.floor(9000 + Math.random() * 900);
    const newRequest: EquipmentRequest = {
      ...reqData,
      id: `rq_${activeStudioId}_${rqNum}`,
      studioId: activeStudioId,
      requestCode: `RQ-${rqNum}`,
      requestedAt: new Date().toISOString(),
      status: 'pending'
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'requests', newRequest.id), newRequest);
      } else {
        setRequests((prev) => [newRequest, ...prev]);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `requests/${newRequest.id}`);
    }

    const newLog: ActivityLog = {
      id: `act_${activeStudioId}_${Date.now()}`,
      studioId: activeStudioId,
      requestCode: `#RQ-${rqNum}`,
      type: 'request',
      title: 'New Equipment Request',
      equipmentName: newRequest.equipmentName,
      actorName: newRequest.employeeName,
      timestamp: 'Just now',
      statusBadge: 'Pending',
      statusColor: 'yellow'
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
      } else {
        setActivityLogs((prev) => [newLog, ...prev]);
      }
    } catch (err) {
      console.error("Error writing activity log:", err);
    }

    showToast('Request Submitted', `Request #${newRequest.requestCode} for ${newRequest.equipmentName} saved.`);

    // Notify Manager about New Request
    await addNotification({
      type: 'new_request',
      targetRole: 'manager',
      recipientName: 'Studio Manager',
      title: 'New Equipment Request',
      message: `${newRequest.employeeName} requested ${newRequest.equipmentName} (${newRequest.requestCode}). Priority: ${newRequest.priority}.`,
      linkTab: 'requests',
      relatedId: newRequest.requestCode,
      severity: newRequest.priority === 'urgent' ? 'warning' : 'info'
    });
  };

  // Update request status with Approval System logic
  const updateRequestStatus = async (requestId: string, status: RequestStatus, comments?: string) => {
    const targetReq = requests.find((r) => r.id === requestId);
    if (!targetReq) return;

    const reviewerName = auth.currentUser?.displayName || 'Studio Manager';
    const reviewedAt = new Date().toISOString();

    const requestUpdates: Partial<EquipmentRequest> = {
      status,
      managerComments: comments || targetReq.managerComments || '',
      reviewedBy: reviewerName,
      reviewedAt
    };

    const updatedReq: EquipmentRequest = {
      ...targetReq,
      ...requestUpdates
    };

    // Update Request in Firestore or local state
    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'requests', requestId), updatedReq, { merge: true });
      } else {
        setRequests((prev) => prev.map((r) => (r.id === requestId ? updatedReq : r)));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `requests/${requestId}`);
    }

    // On Approval: Automatically update equipment status from 'available' -> 'assigned'
    if (status === 'approved') {
      // Find equipment by targetReq.equipmentId or name match
      let eqItem = equipmentList.find((e) => e.id === targetReq.equipmentId);
      if (!eqItem) {
        eqItem = equipmentList.find(
          (e) =>
            e.name.toLowerCase().trim() === targetReq.equipmentName.toLowerCase().trim() ||
            e.name.toLowerCase().includes(targetReq.equipmentName.toLowerCase())
        );
      }

      if (eqItem) {
        const eqUpdates = {
          status: 'assigned' as const,
          assignedTo: targetReq.employeeId,
          assignedToName: targetReq.employeeName,
          locationOfUse: targetReq.projectName || targetReq.purpose || 'Production Shoot'
        };

        try {
          if (auth.currentUser) {
            await setDoc(doc(db, 'equipment', eqItem.id), { ...eqItem, ...eqUpdates }, { merge: true });
          }
          // Always update local equipmentList state
          setEquipmentList((prev) =>
            prev.map((item) => (item.id === eqItem!.id ? { ...item, ...eqUpdates } : item))
          );
        } catch (err) {
          console.error('Error updating equipment status on request approval:', err);
        }

        // Create Assignment record
        const asNum = Math.floor(4000 + Math.random() * 900);
        const newAssignment: Assignment = {
          id: `as_${activeStudioId}_${asNum}`,
          studioId: activeStudioId,
          assignmentCode: `AS-${asNum}`,
          equipmentId: eqItem.id,
          equipmentTag: eqItem.tag,
          equipmentName: eqItem.name,
          category: eqItem.category,
          employeeId: targetReq.employeeId,
          employeeName: targetReq.employeeName,
          assignedDate: new Date().toISOString().split('T')[0],
          expectedReturnDate: targetReq.expectedReturnDate || targetReq.endDate,
          assignedBy: reviewerName,
          locationOfUse: targetReq.projectName || targetReq.purpose || 'Production Shoot',
          status: 'active'
        };

        try {
          if (auth.currentUser) {
            await setDoc(doc(db, 'assignments', newAssignment.id), newAssignment);
          }
          setAssignments((prevAs) => [newAssignment, ...prevAs]);
        } catch (err) {
          console.error('Error creating assignment record on approval:', err);
        }
      }

      // Generate Activity Log for Approval
      const newLog: ActivityLog = {
        id: `act_${activeStudioId}_${Date.now()}`,
        studioId: activeStudioId,
        requestCode: `#${targetReq.requestCode}`,
        type: 'checkout',
        title: 'Request Approved & Equipment Assigned',
        equipmentName: targetReq.equipmentName,
        actorName: reviewerName,
        timestamp: 'Just now',
        statusBadge: 'Approved',
        statusColor: 'green'
      };

      try {
        if (auth.currentUser) {
          await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
        }
        setActivityLogs((prev) => [newLog, ...prev]);
      } catch (err) {
        console.error('Error writing activity log on approval:', err);
      }

      const commentSuffix = comments ? ` Comment: "${comments}"` : '';
      showToast(
        'Request Approved',
        `Request #${targetReq.requestCode} approved and gear assigned to ${targetReq.employeeName}.${commentSuffix}`
      );

      // Notify Employee of Approval
      await addNotification({
        type: 'request_approved',
        targetRole: 'employee',
        recipientEmployeeId: targetReq.employeeId,
        recipientName: targetReq.employeeName,
        title: 'Request Approved 🎉',
        message: `Your request ${targetReq.requestCode} for ${targetReq.equipmentName} has been approved.`,
        linkTab: 'requests',
        relatedId: targetReq.requestCode,
        severity: 'success'
      });
    } else if (status === 'rejected') {
      // Generate Activity Log for Rejection
      const newLog: ActivityLog = {
        id: `act_${activeStudioId}_${Date.now()}`,
        studioId: activeStudioId,
        requestCode: `#${targetReq.requestCode}`,
        type: 'request',
        title: 'Request Rejected',
        equipmentName: targetReq.equipmentName,
        actorName: reviewerName,
        timestamp: 'Just now',
        statusBadge: 'Rejected',
        statusColor: 'red'
      };

      try {
        if (auth.currentUser) {
          await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
        }
        setActivityLogs((prev) => [newLog, ...prev]);
      } catch (err) {
        console.error('Error writing activity log on rejection:', err);
      }

      showToast('Request Rejected', `Request #${targetReq.requestCode} was declined by manager.`, 'info');

      // Notify Employee of Rejection
      await addNotification({
        type: 'request_rejected',
        targetRole: 'employee',
        recipientEmployeeId: targetReq.employeeId,
        recipientName: targetReq.employeeName,
        title: 'Request Declined',
        message: `Your request ${targetReq.requestCode} for ${targetReq.equipmentName} was declined.${comments ? ` Reason: ${comments}` : ''}`,
        linkTab: 'requests',
        relatedId: targetReq.requestCode,
        severity: 'warning'
      });
    } else if (status === 'fulfilled') {
      showToast('Request Fulfilled', `Equipment assigned to ${targetReq.employeeName}.`);
    }
  };

  // Process return
  const processReturnItem = async ({ equipmentId, condition, notes, employeeName }: { equipmentId: string; condition: EquipmentCondition; notes: string; employeeName: string }) => {
    const eq = equipmentList.find((e) => e.id === equipmentId);
    if (!eq) return;

    const newStatus: EquipmentStatus = condition === 'needs_maintenance' || condition === 'damaged' ? 'maintenance' : 'available';

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'equipment', equipmentId), {
          ...eq,
          status: newStatus,
          condition,
          assignedTo: null,
          assignedToName: null
        }, { merge: true });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `equipment/${equipmentId}`);
    }

    // Update matching assignments locally
    setAssignments((prev) =>
      prev.map((a) => (a.equipmentId === equipmentId ? { ...a, status: 'returned' } : a))
    );

    // Create return record in Firestore
    const rtNum = Math.floor(2000 + Math.random() * 900);
    const newReturn: ReturnRecord = {
      id: `rt_${activeStudioId}_${rtNum}`,
      studioId: activeStudioId,
      returnCode: `RT-${rtNum}`,
      equipmentId: eq.id,
      equipmentTag: eq.tag,
      equipmentName: eq.name,
      employeeName: employeeName || eq.assignedToName || 'Crew Member',
      returnDate: new Date().toLocaleDateString('en-US'),
      conditionOnReturn: condition,
      checkedInBy: auth.currentUser?.displayName || 'Studio Manager',
      notes,
      status: condition === 'needs_maintenance' || condition === 'damaged' ? 'needs_repair' : 'cleared'
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'returns', newReturn.id), newReturn);
      } else {
        setReturns((prev) => [newReturn, ...prev]);
      }
    } catch (err) {
      console.error("Error writing return document:", err);
    }

    // Activity log
    const newLog: ActivityLog = {
      id: `act_${activeStudioId}_${Date.now()}`,
      studioId: activeStudioId,
      type: 'return',
      title: 'Equipment Returned',
      equipmentName: eq.name,
      actorName: employeeName || 'Crew Member',
      timestamp: 'Just now',
      statusBadge: 'Returned',
      statusColor: 'gray'
    };

    try {
      if (auth.currentUser) {
        await setDoc(doc(db, 'activity_logs', newLog.id), newLog);
      } else {
        setActivityLogs((prev) => [newLog, ...prev]);
      }
    } catch (err) {
      console.error("Error writing activity log:", err);
    }

    showToast('Item Checked In', `${eq.name} returned successfully. Status updated in Firestore.`);

    // Notify Manager about return submission
    await addNotification({
      type: 'return_submitted',
      targetRole: 'manager',
      recipientName: 'Studio Manager',
      title: 'Equipment Return Checked In',
      message: `${newReturn.employeeName} checked in ${eq.name} (${eq.tag}) - Return #${newReturn.returnCode}.`,
      linkTab: 'returns',
      relatedId: newReturn.returnCode,
      severity: 'success'
    });

    // Notify Manager if item is damaged or needs repair
    if (condition === 'damaged' || condition === 'needs_maintenance') {
      await addNotification({
        type: 'damage_report',
        targetRole: 'manager',
        recipientName: 'Studio Manager',
        title: '⚠️ Equipment Damage Reported',
        message: `${eq.name} (${eq.tag}) was returned in '${condition}' condition by ${newReturn.employeeName}.${notes ? ` Notes: ${notes}` : ''}`,
        linkTab: 'reports',
        relatedId: eq.tag,
        severity: 'error'
      });
    }
  };

  return (
    <AppContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        searchQuery,
        setSearchQuery,
        equipmentList,
        categories,
        employees,
        requests,
        assignments,
        returns,
        activityLogs,
        notifications,
        isFirestoreConnected,
        isNewEquipmentModalOpen,
        setIsNewEquipmentModalOpen,
        isNewRequestModalOpen,
        setIsNewRequestModalOpen,
        isProcessReturnModalOpen,
        setIsProcessReturnModalOpen,
        isEmployeeModalOpen,
        setIsEmployeeModalOpen,
        editingEmployee,
        setEditingEmployee,
        isNotificationHistoryModalOpen,
        setIsNotificationHistoryModalOpen,
        selectedEquipmentItem,
        setSelectedEquipmentItem,
        editingEquipmentItem,
        setEditingEquipmentItem,
        qrModalItem,
        setQrModalItem,
        addEquipmentItem,
        updateEquipmentItem,
        deleteEquipmentItem,
        archiveEquipmentItem,
        addCategory,
        updateCategory,
        deleteCategory,
        addEmployee,
        updateEmployee,
        deactivateEmployee,
        deleteEmployee,
        addEquipmentRequest,
        updateRequestStatus,
        processReturnItem,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotifications,
        deleteNotification,
        sendReturnReminder,
        toasts,
        showToast,
        removeToast
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
