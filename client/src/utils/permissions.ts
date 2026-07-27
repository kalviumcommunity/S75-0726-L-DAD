import type { User } from '../services/api/auth.service';

export const USER_ROLES = {
  MANAGER: 'Manager',
  ANALYST: 'Analyst',
  COORDINATOR: 'Coordinator',
} as const;

export const ROLE_ACCESS = {
  dashboard: [USER_ROLES.MANAGER, USER_ROLES.ANALYST],
  reports: [USER_ROLES.MANAGER, USER_ROLES.ANALYST],
  analytics: [USER_ROLES.MANAGER, USER_ROLES.ANALYST],
  shipments: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR],
  warehouseTransfers: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR],
  delayReports: [USER_ROLES.MANAGER, USER_ROLES.COORDINATOR],
  auditLogs: [USER_ROLES.MANAGER],
  users: [USER_ROLES.MANAGER],
  profile: [USER_ROLES.MANAGER, USER_ROLES.ANALYST, USER_ROLES.COORDINATOR],
  search: [USER_ROLES.MANAGER, USER_ROLES.ANALYST, USER_ROLES.COORDINATOR],
} as const;

export const canAccessRoute = (role: User['role'] | undefined, allowedRoles: readonly string[]) => {
  if (!role) {
    return false;
  }

  return allowedRoles.includes(role);
};
