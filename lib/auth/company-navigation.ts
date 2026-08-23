// // ============================================================
// // COMPANY SIDEBAR & ROLE ACCESS - START
// // Added for company-specific navigation and role-based access
// // ============================================================

// import { Role } from "@/app/generated/prisma/client";
// import {
//   LayoutDashboard,
//   Users,
//   Package,
//   History,
//   LucideIcon,
//   UserPlus,
// PackagePlus,
// } from "lucide-react";

// export interface CompanyNavItem {
//   key: string;
//   title: string;
//   hrefSuffix: string;
//   icon: LucideIcon;
//   allowedRoles: Role[];
//    children?: CompanyNavItem[];
// }

// export const COMPANY_NAV_CONFIG: CompanyNavItem[] = [
//   {
//     key: "dashboard",
//     title: "Dashboard",
//     hrefSuffix: "/dashboard",
//     icon: LayoutDashboard,
//     allowedRoles: [
//       Role.SUPERADMIN,
//       Role.ADMIN,
//       Role.MANAGER,
//       Role.STAFF,
//       Role.INVENTORY,
//       Role.CASHIER,
//       Role.REP,
//     ],
//   },
//   {
//     key: "members",
//     title: "Members",
//     hrefSuffix: "/members",
//     icon: Users,
//     allowedRoles: [Role.SUPERADMIN, Role.ADMIN, Role.MANAGER],
//         children: [
//       {
//         key: "members-create",
//         title: "Create Member",
//         hrefSuffix: "/members/create",
//         icon: UserPlus,
//         allowedRoles: [
//           Role.SUPERADMIN,
//           Role.ADMIN,
//           Role.MANAGER,
//         ],
//       },
//       {
//         key: "members-view",
//         title: "View Members",
//         hrefSuffix: "/members",
//         icon: Users,
//         allowedRoles: [
//           Role.SUPERADMIN,
//           Role.ADMIN,
//           Role.MANAGER,
//         ],
//       },
//     ],
//   },
//   {
//     key: "products",
//     title: "Products",
//     hrefSuffix: "/products",
//     icon: Package,
//     allowedRoles: [
//       Role.SUPERADMIN,
//       Role.ADMIN,
//       Role.MANAGER,
//       Role.STAFF,
//       Role.INVENTORY,
//       Role.REP,
//     ],
//   },
//   {
//     key: "audit-logs",
//     title: "Audit Logs",
//     hrefSuffix: "/audit-logs",
//     icon: History,
//     allowedRoles: [Role.SUPERADMIN, Role.ADMIN],
//   },
// ];

// export function getCompanyNavItems(
//   role: Role,
//   companySlug: string
// ): Array<CompanyNavItem & { href: string }> {
//   return COMPANY_NAV_CONFIG.filter((item) =>
//     item.allowedRoles.includes(role)
//   ).map((item) => ({
//     ...item,
//     href: `/c/${companySlug}${item.hrefSuffix}`,
//   }));
// }

// export function isRoleAllowedForRoute(
//   routeKey: string,
//   role: Role
// ): boolean {
//   const navItem = COMPANY_NAV_CONFIG.find((item) => item.key === routeKey);
//   if (!navItem) return false;
//   return navItem.allowedRoles.includes(role);
// }

// // ============================================================
// // COMPANY SIDEBAR & ROLE ACCESS - END
// // ============================================================



// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS
// ============================================================

import { Role } from "@/app/generated/prisma/client";
import {
  LayoutDashboard,
  ShoppingBag,
  ClipboardList,
  Clock,
  Truck,
  WashingMachine,
  PackageCheck,
  Users,
  Store,
  UserCheck,
  History,
  Route,
  CalendarClock,
  CreditCard,
  FileText,
  DollarSign,
  AlertCircle,
  Settings,
  Package,
  Tag,
  UserPlus,
  ShieldCheck,
  BarChart3,
  TrendingUp,
  FileBarChart,
  Scale,
  BadgeCheck,
  PieChart,
  Activity,
  LucideIcon,
} from "lucide-react";

export interface CompanyNavChild {
  key: string;
  title: string;
  hrefSuffix: string;
  icon: any;
  allowedRoles: Role[];
}

export interface CompanyNavItem {
  key: string;
  title: string;
  hrefSuffix: string;
  icon: any;
  allowedRoles: Role[];
  children?: CompanyNavChild[];
}

const ADMIN_ONLY_ROLES: Role[] = [Role.SUPERADMIN, Role.ADMIN];

export const COMPANY_NAV_CONFIG: CompanyNavItem[] = [
  // ==========================================================
  // DASHBOARD
  // ==========================================================
  {
    key: "dashboard",
    title: "Dashboard",
    hrefSuffix: "/dashboard",
    icon: LayoutDashboard,
    allowedRoles: ADMIN_ONLY_ROLES,
  },

  // ==========================================================
  // OPERATIONS
  // ==========================================================
  {
    key: "operations",
    title: "OPERATIONS",
    hrefSuffix: "/rep/orders",
    icon: ShoppingBag,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "operations-orders",
        title: "Orders",
        hrefSuffix: "/rep/orders",
        icon: ClipboardList,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "operations-pending-approval",
        title: "Pending Approval",
        hrefSuffix: "/rep/orders/admin-accept",
        icon: Clock,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "operations-collections",
        title: "Collections",
        hrefSuffix: "/driver/collect-products",
        icon: Truck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "operations-laundry-processing",
        title: "Laundry Processing",
        hrefSuffix: "/londary-details",
        icon: WashingMachine,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "operations-deliveries",
        title: "Deliveries",
        hrefSuffix: "/driver/deliver-products",
        icon: PackageCheck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // CUSTOMERS
  // ==========================================================
  {
    key: "customers",
    title: "CUSTOMERS",
    hrefSuffix: "/retail-shops",
    icon: Users,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "customers-list",
        title: "Customers",
        hrefSuffix: "/retail-shops",
        icon: Store,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "customer-visits",
        title: "Customer Visits",
        hrefSuffix: "/rep/customers",
        icon: UserCheck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "customer-history",
        title: "Customer History",
        hrefSuffix: "/customers/history",
        icon: History,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // ROUTES
  // ==========================================================
  {
    key: "routes",
    title: "ROUTES",
    hrefSuffix: "/routes",
    icon: Route,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "routes-list",
        title: "Routes",
        hrefSuffix: "/routes",
        icon: Route,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "route-customers",
        title: "Route Customers",
        hrefSuffix: "/routes/customers",
        icon: Users,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "daily-assignments",
        title: "Daily Assignments",
        hrefSuffix: "/route-assignments",
        icon: CalendarClock,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // BILLING
  // ==========================================================
  {
    key: "billing",
    title: "BILLING",
    hrefSuffix: "/driver/invoices",
    icon: CreditCard,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "billing-invoices",
        title: "Invoices",
        hrefSuffix: "/driver/invoices",
        icon: FileText,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "billing-payments",
        title: "Payments",
        hrefSuffix: "/billing/payments",
        icon: DollarSign,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "billing-outstanding",
        title: "Outstanding",
        hrefSuffix: "/billing/outstanding",
        icon: AlertCircle,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "billing-payment-history",
        title: "Payment History",
        hrefSuffix: "/billing/payment-history",
        icon: History,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // MANAGEMENT
  // ==========================================================
  {
    key: "management",
    title: "MANAGEMENT",
    hrefSuffix: "/products",
    icon: Settings,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "management-services",
        title: "Services",
        hrefSuffix: "/products",
        icon: Package,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "management-pricing",
        title: "Pricing",
        hrefSuffix: "/management/pricing",
        icon: Tag,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "management-users",
        title: "Users",
        hrefSuffix: "/members",
        icon: UserPlus,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "management-roles-permissions",
        title: "Roles & Permissions",
        hrefSuffix: "/management/roles-permissions",
        icon: ShieldCheck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // REPORTS
  // ==========================================================
  {
    key: "reports",
    title: "REPORTS",
    hrefSuffix: "/reports/sales",
    icon: BarChart3,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "reports-sales",
        title: "Sales",
        hrefSuffix: "/reports/sales",
        icon: TrendingUp,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-orders",
        title: "Orders",
        hrefSuffix: "/reports/orders",
        icon: FileBarChart,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-kg",
        title: "KG",
        hrefSuffix: "/reports/kg",
        icon: Scale,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-ref-performance",
        title: "REF Performance",
        hrefSuffix: "/reports/ref-performance",
        icon: BadgeCheck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-driver-performance",
        title: "Driver Performance",
        hrefSuffix: "/reports/driver-performance",
        icon: Truck,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-route-performance",
        title: "Route Performance",
        hrefSuffix: "/reports/route-performance",
        icon: Route,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
      {
        key: "reports-financial-reports",
        title: "Financial Reports",
        hrefSuffix: "/reports/financial-reports",
        icon: PieChart,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },

  // ==========================================================
  // HISTORY
  // ==========================================================
  {
    key: "history",
    title: "HISTORY",
    hrefSuffix: "/audit-logs",
    icon: History,
    allowedRoles: ADMIN_ONLY_ROLES,
    children: [
      {
        key: "history-activity-history",
        title: "Activity History",
        hrefSuffix: "/audit-logs",
        icon: Activity,
        allowedRoles: ADMIN_ONLY_ROLES,
      },
    ],
  },
];

// ============================================================
// REF (SALES REPRESENTATIVE) NAVIGATION CONFIG
// ============================================================

export const REF_NAV_CONFIG: CompanyNavItem[] = [
  {
    key: "rep-dashboard",
    title: "Dashboard",
    hrefSuffix: "/rep/dashboard",
    icon: LayoutDashboard,
    allowedRoles: [Role.REP],
  },
  {
    key: "rep-my-work",
    title: "MY WORK",
    hrefSuffix: "/rep/todays-route",
    icon: UserCheck,
    allowedRoles: [Role.REP],
    children: [
      {
        key: "rep-todays-route",
        title: "Today's Route",
        hrefSuffix: "/rep/todays-route",
        icon: Route,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-customers",
        title: "Customers",
        hrefSuffix: "/rep/customers",
        icon: Store,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-visits",
        title: "Customer Visits",
        hrefSuffix: "/rep/visits",
        icon: UserCheck,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-orders",
        title: "Orders",
        hrefSuffix: "/rep/orders",
        icon: ClipboardList,
        allowedRoles: [Role.REP],
      },
    ],
  },
  {
    key: "rep-collection",
    title: "COLLECTION",
    hrefSuffix: "/rep/collections",
    icon: Truck,
    allowedRoles: [Role.REP],
    children: [
      {
        key: "rep-collections-ready",
        title: "Ready for Collection",
        hrefSuffix: "/rep/collections/ready",
        icon: Clock,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-collections",
        title: "Collections",
        hrefSuffix: "/rep/collections",
        icon: Truck,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-collections-history",
        title: "Collection History",
        hrefSuffix: "/rep/collections/history",
        icon: History,
        allowedRoles: [Role.REP],
      },
    ],
  },
  {
    key: "rep-billing",
    title: "BILLING",
    hrefSuffix: "/rep/invoices",
    icon: CreditCard,
    allowedRoles: [Role.REP],
    children: [
      {
        key: "rep-invoices",
        title: "My Invoices",
        hrefSuffix: "/rep/invoices",
        icon: FileText,
        allowedRoles: [Role.REP],
      },
      {
        key: "rep-payments",
        title: "My Payments",
        hrefSuffix: "/rep/payments",
        icon: DollarSign,
        allowedRoles: [Role.REP],
      },
    ],
  },
  {
    key: "rep-history",
    title: "HISTORY",
    hrefSuffix: "/rep/history",
    icon: History,
    allowedRoles: [Role.REP],
    children: [
      {
        key: "rep-my-history",
        title: "My History",
        hrefSuffix: "/rep/history",
        icon: Activity,
        allowedRoles: [Role.REP],
      },
    ],
  },
];

// ============================================================
// DRIVER (LOGISTICS) NAVIGATION CONFIG
// ============================================================

export const DRIVER_NAV_CONFIG: CompanyNavItem[] = [
  {
    key: "driver-dashboard",
    title: "Dashboard",
    hrefSuffix: "/driver/dashboard",
    icon: LayoutDashboard,
    allowedRoles: [Role.DRIVER],
  },
  {
    key: "driver-my-work",
    title: "MY WORK",
    hrefSuffix: "/driver/assignment",
    icon: Truck,
    allowedRoles: [Role.DRIVER],
    children: [
      {
        key: "driver-assignment",
        title: "Today's Assignment",
        hrefSuffix: "/driver/assignment",
        icon: Route,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-pickups",
        title: "Pickup Orders",
        hrefSuffix: "/driver/pickups",
        icon: Clock,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-deliveries-work",
        title: "Delivery Orders",
        hrefSuffix: "/driver/deliveries",
        icon: PackageCheck,
        allowedRoles: [Role.DRIVER],
      },
    ],
  },
  {
    key: "driver-collection",
    title: "COLLECTION",
    hrefSuffix: "/driver/collect-products",
    icon: Truck,
    allowedRoles: [Role.DRIVER],
    children: [
      {
        key: "driver-ready-pickups",
        title: "Ready for Pickup",
        hrefSuffix: "/driver/ready-pickups",
        icon: Clock,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-collect-products",
        title: "Collections",
        hrefSuffix: "/driver/collect-products",
        icon: Truck,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-collections-history",
        title: "Collection History",
        hrefSuffix: "/driver/collections/history",
        icon: History,
        allowedRoles: [Role.DRIVER],
      },
    ],
  },
  {
    key: "driver-delivery",
    title: "DELIVERY",
    hrefSuffix: "/driver/deliver-products",
    icon: PackageCheck,
    allowedRoles: [Role.DRIVER],
    children: [
      {
        key: "driver-ready-deliveries",
        title: "Ready for Delivery",
        hrefSuffix: "/driver/ready-deliveries",
        icon: Clock,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-deliver-products",
        title: "Out for Delivery",
        hrefSuffix: "/driver/deliver-products",
        icon: PackageCheck,
        allowedRoles: [Role.DRIVER],
      },
      {
        key: "driver-deliveries-history",
        title: "Delivery History",
        hrefSuffix: "/driver/deliveries/history",
        icon: History,
        allowedRoles: [Role.DRIVER],
      },
    ],
  },
  {
    key: "driver-billing",
    title: "BILLING",
    hrefSuffix: "/driver/invoices",
    icon: CreditCard,
    allowedRoles: [Role.DRIVER],
    children: [
      {
        key: "driver-invoices",
        title: "My Invoices",
        hrefSuffix: "/driver/invoices",
        icon: FileText,
        allowedRoles: [Role.DRIVER],
      },
    ],
  },
  {
    key: "driver-history",
    title: "HISTORY",
    hrefSuffix: "/driver/history",
    icon: History,
    allowedRoles: [Role.DRIVER],
    children: [
      {
        key: "driver-my-history",
        title: "My History",
        hrefSuffix: "/driver/history",
        icon: Activity,
        allowedRoles: [Role.DRIVER],
      },
    ],
  },
];

// ============================================================
// GET NAVIGATION FOR CURRENT ROLE
// ============================================================

export function getCompanyNavItems(
  role: Role,
  companySlug: string
): Array<CompanyNavItem & {
  href: string;
  children?: Array<CompanyNavItem & { href: string }>;
}> {
  let targetConfig = COMPANY_NAV_CONFIG;
  if (role === Role.REP) {
    targetConfig = REF_NAV_CONFIG;
  } else if (role === Role.DRIVER) {
    targetConfig = DRIVER_NAV_CONFIG;
  }

  return targetConfig
    .filter((item) =>
      item.allowedRoles.includes(role)
    )
    .map((item) => {
      let hrefSuffix = item.hrefSuffix;

      return {
        ...item,

        href: `/c/${companySlug}${hrefSuffix}`,

        children: item.children
          ?.filter((child) =>
            child.allowedRoles.includes(role)
          )
          .map((child) => ({
            ...child,
            href: `/c/${companySlug}${child.hrefSuffix}`,
          })),
      };
    });
}

// ============================================================
// CHECK ROLE ACCESS FOR A ROUTE
// ============================================================

export function isRoleAllowedForRoute(
  routeKey: string,
  role: Role
): boolean {
  let targetConfig = COMPANY_NAV_CONFIG;
  if (role === Role.REP) {
    targetConfig = REF_NAV_CONFIG;
  } else if (role === Role.DRIVER) {
    targetConfig = DRIVER_NAV_CONFIG;
  }

  // Check top-level routes
  const navItem = targetConfig.find(
    (item) => item.key === routeKey
  );

  if (navItem) {
    return navItem.allowedRoles.includes(role);
  }

  // Check child routes
  for (const item of targetConfig) {
    const child = item.children?.find(
      (childItem) => childItem.key === routeKey
    );

    if (child) {
      return child.allowedRoles.includes(role);
    }
  }

  return false;
}