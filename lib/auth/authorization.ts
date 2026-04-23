import type { userRoleEnum } from "@/lib/db/schema";

type UserRole = (typeof userRoleEnum.enumValues)[number];

export function hasRequiredRole(userRole: UserRole, allowedRoles: UserRole[]) {
  return allowedRoles.includes(userRole);
}
