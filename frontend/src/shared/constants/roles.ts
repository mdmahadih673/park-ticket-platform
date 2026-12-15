export const USER_ROLES = [
  "CUSTOMER",
  "PARK_STAFF",
  "SHOP_OWNER",
  "ENTERTAINMENT_OPERATOR",
  "PRIMARY_PARK_MANAGER",
  "SUPER_ADMIN",
] as const;

export type UserRole = (typeof USER_ROLES)[number];
