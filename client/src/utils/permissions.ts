import type { User } from '../services/api/auth.service';

export const USER_ROLES = {
  MANAGER: 'Manager',
  ANALYST: 'Analyst',
  COORDINATOR: 'Coordinator',
} as const;

const normalizeRole = (role: string | undefined | null) => {
  if (!role) return '';
  return String(role).trim().toLowerCase();
};

export const getNormalizedRole = (role: User['role'] | string | undefined | null) => {
  const normalizedRole = normalizeRole(role);

  if (normalizedRole === normalizeRole(USER_ROLES.MANAGER)) return USER_ROLES.MANAGER;
  if (normalizedRole === normalizeRole(USER_ROLES.ANALYST)) return USER_ROLES.ANALYST;
  if (normalizedRole === normalizeRole(USER_ROLES.COORDINATOR)) return USER_ROLES.COORDINATOR;

  return role ? String(role).trim() : '';
};

export const canAccessRoute = (role: User['role'] | undefined, allowedRoles: readonly string[]) => {
  const normalizedRole = getNormalizedRole(role);

  if (!normalizedRole) {
    return false;
  }

  return allowedRoles.some((allowedRole) => getNormalizedRole(allowedRole) === normalizedRole);
};
