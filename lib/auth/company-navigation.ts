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
  Users,
  UserPlus,
  Package,
  PackagePlus,
  History,
  LucideIcon,
  Store,
  FileText,
  Truck,
  PackageCheck,
  Clock,
} from "lucide-react";

export interface CompanyNavItem {
  key: string;
  title: string;
  hrefSuffix: string;
  icon: LucideIcon;
  allowedRoles: Role[];
  children?: CompanyNavItem[];
}

export const COMPANY_NAV_CONFIG: CompanyNavItem[] = [
  // ==========================================================
  // DASHBOARD
  // ==========================================================
  {
    key: "dashboard",
    title: "Dashboard",
    hrefSuffix: "/dashboard",
    icon: LayoutDashboard,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.STAFF,
      Role.INVENTORY,
      Role.CASHIER,
      Role.REP,
      Role.DRIVER,
    ],
  },

  // ==========================================================
  // MEMBERS
  // ==========================================================
  {
    key: "members",
    title: "Members",
    hrefSuffix: "/",
    icon: Users,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ],

    children: [
      {
        key: "members",
        title: "Members",
        hrefSuffix: "/members",
        icon: UserPlus,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
        ],
      },
      {
        key: "retail-shops",
        title: "Customers",
        hrefSuffix: "/retail-shops",
        icon: Store,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
        ],
      },
      {
        key: "routes",
        title: "Routes",
        hrefSuffix: "/routes",
        icon: Users,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
        ],
      },
      
      {
        key: "route-assignments",
        title: "Route Assignments",
        hrefSuffix: "/route-assignments",
        icon: UserPlus,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
        ],
      },
    ],
  },

    {
    key: "rep",
    title: "Customer",
    hrefSuffix: "/rep/customers",
    icon: LayoutDashboard,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.REP,
      Role.DRIVER,
    ],
  },

      {
    key: "order-accept",
    title: "Orders accept",
    hrefSuffix: "/rep/orders/admin-accept",
    icon: LayoutDashboard,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
    ],
  },

      {
    key: "order",
    title: "Orders",
    hrefSuffix: "/rep/orders",
    icon: LayoutDashboard,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.REP,
      Role.ADMIN,
    ],
  },

  {
    key: "collect-products",
    title: "Collect Products",
    hrefSuffix: "/driver/collect-products",
    icon: Truck,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.DRIVER,
      Role.REP,
    ],
  },
  {
    key: "driver-history",
    title: "Driver History",
    hrefSuffix: "/driver/history",
    icon: Clock,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.DRIVER,
      Role.REP,
    ],
  },
  {
    key: "drivers",
    title: "Drivers",
    hrefSuffix: "/driver/invoices",
    icon: Truck,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.DRIVER,
      Role.REP,
    ],
  },
  {
    key: "collected-orders",
    title: "Collected Orders",
    hrefSuffix: "/admin/collected-orders",
    icon: PackageCheck,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
    ],
  },
      {
    key: "londary-details",
    title: "Londary Details",
    hrefSuffix: "/londary-details",
    icon: LayoutDashboard,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
  
    ],
  },
  // ==========================================================
  // PRODUCTS
  // ==========================================================
  {
    key: "products",
    title: "Products",
    hrefSuffix: "/products",
    icon: Package,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
      Role.MANAGER,
      Role.STAFF,
      Role.INVENTORY,
      Role.REP,
      Role.DRIVER,
    ],

    children: [
      {
        key: "products-create",
        title: "Create Product",
        hrefSuffix: "/products/create",
        icon: PackagePlus,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
          Role.INVENTORY,
        ],
      },
      {
        key: "products-view",
        title: "View Products",
        hrefSuffix: "/products",
        icon: Package,
        allowedRoles: [
          Role.SUPERADMIN,
          Role.ADMIN,
          Role.MANAGER,
          Role.STAFF,
          Role.INVENTORY,
          Role.REP,
          Role.DRIVER,
        ],
      },
    ],
  },

  // ==========================================================
  // AUDIT LOGS
  // ==========================================================
  {
    key: "audit-logs",
    title: "Audit Logs",
    hrefSuffix: "/audit-logs",
    icon: History,
    allowedRoles: [
      Role.SUPERADMIN,
      Role.ADMIN,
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
  return COMPANY_NAV_CONFIG
    .filter((item) =>
      item.allowedRoles.includes(role)
    )
    .map((item) => {
      let hrefSuffix = item.hrefSuffix;
      if (item.key === "dashboard" && (role === Role.REP || role === Role.DRIVER)) {
        hrefSuffix = "/driver/dashboard";
      }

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
  // Check top-level routes
  const navItem = COMPANY_NAV_CONFIG.find(
    (item) => item.key === routeKey
  );

  if (navItem) {
    return navItem.allowedRoles.includes(role);
  }

  // Check child routes
  for (const item of COMPANY_NAV_CONFIG) {
    const child = item.children?.find(
      (childItem) => childItem.key === routeKey
    );

    if (child) {
      return child.allowedRoles.includes(role);
    }
  }

  return false;
}