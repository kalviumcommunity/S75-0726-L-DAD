import type { User } from '../services/api/auth.service';

export const USER_ROLES = {
  MANAGER: 'Manager',
  ANALYST: 'Analyst',
  COORDINATOR: 'Coordinator',
} as const;

export const ROLE_LABELS: Record<string, string> = {
  [USER_ROLES.MANAGER]: 'Operations Manager',
  [USER_ROLES.ANALYST]: 'Logistics Analyst',
  [USER_ROLES.COORDINATOR]: 'Delivery Coordinator',
};

export const ALL_AUTHENTICATED_ROLES = [
  USER_ROLES.MANAGER,
  USER_ROLES.ANALYST,
  USER_ROLES.COORDINATOR,
] as const;

export const APP_ROUTE_CONFIG = {
  dashboard: {
    path: '/dashboard',
    label: 'Dashboard',
    allowedRoles: ALL_AUTHENTICATED_ROLES,
    showInSidebar: true,
  },
  shipments: {
    path: '/shipments',
    label: 'Shipments',
    allowedRoles: ALL_AUTHENTICATED_ROLES,
    showInSidebar: true,
  },
  warehouseTransfers: {
    path: '/warehouse-transfers',
    label: 'Warehouse Transfers',
    allowedRoles: ALL_AUTHENTICATED_ROLES,
    showInSidebar: true,
  },
  warehouseAnalytics: {
    path: '/warehouse-analytics',
    label: 'Warehouse Analytics',
    allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] as const,
    showInSidebar: true,
  },
  delayReports: {
    path: '/delay-reports',
    label: 'Delay Reports',
    allowedRoles: ALL_AUTHENTICATED_ROLES,
    showInSidebar: true,
  },
  reports: {
    path: '/reports',
    label: 'Reports',
    allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] as const,
    showInSidebar: true,
  },
  auditLogs: {
    path: '/audit-logs',
    label: 'Audit Logs',
    allowedRoles: [USER_ROLES.MANAGER, USER_ROLES.ANALYST] as const,
    showInSidebar: true,
  },
  users: {
    path: '/users',
    label: 'User Management',
    allowedRoles: [USER_ROLES.MANAGER] as const,
    showInSidebar: true,
  },
  profile: {
    path: '/profile',
    label: 'Settings',
    allowedRoles: ALL_AUTHENTICATED_ROLES,
    showInSidebar: true,
  },
} as const;

export const SIDEBAR_NAV_ITEMS = Object.values(APP_ROUTE_CONFIG).filter((route) => route.showInSidebar);

export const canAccessRoute = (role: User['role'] | undefined, allowedRoles: readonly string[]) => {
  if (!role) {
    return false;
  }

  return allowedRoles.includes(role);
};

export const canAccessPath = (role: User['role'] | undefined, path: string) => {
  const route = SIDEBAR_NAV_ITEMS.find((item) => item.path === path);

  if (!route) {
    return false;
  }

  return canAccessRoute(role, route.allowedRoles);
};

export const canManageShipmentRecords = (role: User['role'] | undefined) =>
  canAccessRoute(role, [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR]);

export const canArchiveShipmentRecords = (role: User['role'] | undefined) =>
  canAccessRoute(role, [USER_ROLES.MANAGER]);
