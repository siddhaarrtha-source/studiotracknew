import { EquipmentItem, Category, Employee, EquipmentRequest, Assignment, ReturnRecord, ActivityLog, AppNotification } from '../types';

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Cameras & Bodies',
    code: 'CAM',
    description: 'Cinema, mirrorless, and studio camera bodies',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Camera'
  },
  {
    id: 'cat-2',
    name: 'Lenses & Optics',
    code: 'LNS',
    description: 'Prime, zoom, and anamorphic cinema lens sets',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Disc'
  },
  {
    id: 'cat-3',
    name: 'Tripods & Rig Support',
    code: 'TRP',
    description: 'Tripods, fluid heads, gimbals, sliders, dollies, and C-stands',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Layers'
  },
  {
    id: 'cat-4',
    name: 'Microphones & Audio',
    code: 'MIC',
    description: 'Shotgun microphones, wireless lavalier sets, boom poles, and audio recorders',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Mic'
  },
  {
    id: 'cat-5',
    name: 'Lighting & Modifiers',
    code: 'LGT',
    description: 'LED panels, COB lights, softboxes, grids, and scrims',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Sun'
  },
  {
    id: 'cat-6',
    name: 'Drones & Aerial',
    code: 'DRN',
    description: 'Cinema drones, FPV rigs, and flight controllers',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Plane'
  },
  {
    id: 'cat-7',
    name: 'Batteries & Power',
    code: 'BAT',
    description: 'V-Mount batteries, Gold-Mount packs, power stations, and fast chargers',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'Zap'
  },
  {
    id: 'cat-8',
    name: 'Memory Cards & Media',
    code: 'MED',
    description: 'CFexpress Type B cards, SDXC cards, RED MINI-MAGs, and card readers',
    totalItems: 0,
    activeItems: 0,
    maintenanceItems: 0,
    totalValue: 0,
    manager: '',
    iconName: 'HardDrive'
  }
];

export const MOCK_EQUIPMENT: EquipmentItem[] = [];

export const MOCK_EMPLOYEES: Employee[] = [];

export const MOCK_REQUESTS: EquipmentRequest[] = [];

export const MOCK_ASSIGNMENTS: Assignment[] = [];

export const MOCK_RETURNS: ReturnRecord[] = [];

export const MOCK_ACTIVITY_LOGS: ActivityLog[] = [];

export const MOCK_NOTIFICATIONS: AppNotification[] = [];
