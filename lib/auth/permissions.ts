import type { Role } from "@/lib/auth/authorization";

export const PAGE_PERMISSIONS = {
  dashboard: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "CASHIER",
    "STAFF",
    "INVENTORY",
    "REP",
  ],

  users: [
    "SUPERADMIN",
    "ADMIN",
  ],

  customers: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "CASHIER",
    "STAFF",
    "REP",
  ],

  orders: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "CASHIER",
    "STAFF",
    "REP",
  ],

  pickup: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "STAFF",
    "REP",
  ],

  processing: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "STAFF",
    "INVENTORY",
  ],

  inventory: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "INVENTORY",
  ],

  reports: [
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
  ],

  settings: [
    "SUPERADMIN",
    "ADMIN",
  ],

  companies: [
    "SUPERADMIN",
  ],
} as const satisfies Record<
  string,
  readonly Role[]
>;

export function canAccessPage(
  role: Role,
  page: keyof typeof PAGE_PERMISSIONS
) {
  return PAGE_PERMISSIONS[
    page
  ].includes(
    role as never
  );
}