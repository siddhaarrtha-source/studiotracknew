export type PageTab = 
  | 'landing'
  | 'dashboard'
  | 'equipment'
  | 'categories'
  | 'employees'
  | 'requests'
  | 'assignments'
  | 'returns'
  | 'reports'
  | 'contact'
  | 'settings';

export type UserRole = 'Studio Manager' | 'Employee';

export interface UserProfile {
  uid: string;
  studioId?: string;
  email: string;
  phone?: string;
  displayName: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  createdAt: string;
  lastLoginAt: string;
  subscriptionStatus?: 'not_started' | 'active_trial' | 'subscribed' | 'expired';
  trialDaysRemaining?: number;
  trialStartDate?: string;
  subscriptionPlan?: string;
}

export type EquipmentStatus = 'available' | 'assigned' | 'maintenance' | 'reserved' | 'retired';

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'fulfilled';

export type RequestPriority = 'urgent' | 'high' | 'normal' | 'low';

export type EquipmentCondition = 'excellent' | 'good' | 'fair' | 'damaged' | 'needs_maintenance';

export interface EquipmentItem {
  id: string;
  studioId?: string;
  tag: string; // e.g. ST-CAM-001 (Asset ID)
  name: string;
  category: string;
  brand?: string;
  model: string;
  serialNumber: string;
  status: EquipmentStatus;
  condition: EquipmentCondition;
  location: string; // e.g. Studio A - Shelf 2
  value: number; // in USD (Purchase Cost)
  assignedTo?: string; // Employee ID or name
  assignedToName?: string;
  purchaseDate: string;
  warrantyExpiry?: string;
  lastMaintained?: string;
  imageUrl?: string;
  qrCodeUrl?: string;
  archived?: boolean;
  specs?: Record<string, string>;
}

export interface Category {
  id: string;
  studioId?: string;
  name: string;
  code: string;
  description: string;
  totalItems: number;
  activeItems: number;
  maintenanceItems: number;
  totalValue: number;
  manager: string;
  iconName: string;
}

export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'on_set' | 'offsite';

export interface Employee {
  id: string;
  studioId?: string;
  employeeId?: string; // Employee ID code e.g. EMP-101
  name: string;
  role: string; // Designation e.g. Lead Cinematographer
  designation?: string;
  department: string;
  email: string;
  phone: string;
  avatar: string; // Avatar URL or initials
  assignedItemsCount: number;
  status: EmployeeStatus;
  joinedDate: string;
}

export interface EquipmentRequest {
  id: string;
  studioId?: string;
  requestCode: string; // e.g. RQ-9012
  equipmentId?: string;
  equipmentName: string;
  category: string;
  employeeId: string;
  employeeName: string;
  employeeAvatar?: string;
  department: string;
  projectName: string;
  purpose?: string; // Purpose of request
  startDate: string;
  requiredDate?: string; // Required date
  endDate: string;
  expectedReturnDate?: string; // Expected return date
  priority: RequestPriority;
  status: RequestStatus;
  requestedAt: string;
  notes?: string;
  remarks?: string; // Remarks/notes
  managerComments?: string; // Comments added by manager upon review
  reviewedBy?: string;
  reviewedAt?: string;
}

export interface Assignment {
  id: string;
  studioId?: string;
  assignmentCode: string; // AS-4010
  equipmentId: string;
  equipmentTag: string;
  equipmentName: string;
  category: string;
  employeeId: string;
  employeeName: string;
  assignedDate: string;
  expectedReturnDate: string;
  assignedBy: string;
  locationOfUse: string;
  status: 'active' | 'overdue' | 'returned';
}

export interface ReturnRecord {
  id: string;
  studioId?: string;
  returnCode: string; // RT-2041
  equipmentId: string;
  equipmentTag: string;
  equipmentName: string;
  employeeName: string;
  returnDate: string;
  conditionOnReturn: EquipmentCondition;
  checkedInBy: string;
  notes?: string;
  status: 'inspected' | 'needs_repair' | 'cleared';
}

export interface ActivityLog {
  id: string;
  studioId?: string;
  requestCode?: string;
  type: 'checkout' | 'return' | 'request' | 'maintenance' | 'registration';
  title: string;
  equipmentName: string;
  actorName: string;
  timestamp: string;
  statusBadge: string;
  statusColor: 'yellow' | 'green' | 'blue' | 'gray' | 'red';
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message: string;
}

export type NotificationTarget = 'manager' | 'employee' | 'all';

export type NotificationType = 
  | 'new_request'        // Notify Manager
  | 'return_submitted'   // Notify Manager
  | 'damage_report'      // Notify Manager
  | 'request_approved'   // Notify Employee
  | 'request_rejected'   // Notify Employee
  | 'return_reminder';   // Notify Employee

export interface AppNotification {
  id: string;
  studioId?: string;
  type: NotificationType;
  targetRole: NotificationTarget;
  recipientEmployeeId?: string;
  recipientName?: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  linkTab?: PageTab;
  relatedId?: string;
  severity?: 'info' | 'success' | 'warning' | 'error';
}
