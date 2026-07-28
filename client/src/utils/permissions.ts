import type { User } from '../services/api/auth.service';

export const USER_ROLES = {
  MANAGER: 'Manager',
  ANALYST: 'Analyst',
  COORDINATOR: 'Coordinator',
} as const;

export const canAccessRoute = (role: User['role'] | undefined, allowedRoles: readonly string[]) => {
  if (!role) {
    return false;
  }

  return allowedRoles.includes(role);
};
