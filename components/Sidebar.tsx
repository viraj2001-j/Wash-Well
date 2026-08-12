// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useEffect, useState } from "react";
// import {
//   LayoutDashboard,
//   Users,
//   ShoppingBag,
//   Truck,
//   WashingMachine,
//   PackageCheck,
//   Boxes,
//   UserCog,
//   BarChart3,
//   Settings,
//   ChevronLeft,
//   ChevronRight,
//   Building2,
// } from "lucide-react";

// import LogOutButton from "./auth/logout-button";

// type Role =
//   | "SUPERADMIN"
//   | "ADMIN"
//   | "MANAGER"
//   | "CASHIER"
//   | "STAFF"
//   | "INVENTORY";

// type NavItem = {
//   title: string;
//   href: string;
//   icon: React.ElementType;
//   roles: Role[];
// };

// const NAV_ITEMS: NavItem[] = [
//   {
//     title: "Dashboard",
//     href: "/dashboard",
//     icon: LayoutDashboard,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "CASHIER",
//       "STAFF",
//       "INVENTORY",
//     ],
//   },

//   {
//     title: "Companies",
//     href: "/admin/companies",
//     icon: Building2,
//     roles: ["SUPERADMIN"],
//   },

//   {
//     title: "Customers",
//     href: "/dashboard/customers",
//     icon: Users,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "CASHIER",
//       "STAFF",
//     ],
//   },

//   {
//     title: "Orders",
//     href: "/dashboard/orders",
//     icon: ShoppingBag,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "CASHIER",
//       "STAFF",
//     ],
//   },

//   {
//     title: "Pickup & Delivery",
//     href: "/dashboard/pickup-delivery",
//     icon: Truck,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "STAFF",
//     ],
//   },

//   {
//     title: "Laundry Processing",
//     href: "/dashboard/processing",
//     icon: WashingMachine,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "STAFF",
//       "INVENTORY",
//     ],
//   },

//   {
//     title: "Ready / Delivery",
//     href: "/dashboard/ready-delivery",
//     icon: PackageCheck,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "CASHIER",
//       "STAFF",
//     ],
//   },

//   {
//     title: "Inventory",
//     href: "/dashboard/inventory",
//     icon: Boxes,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//       "INVENTORY",
//     ],
//   },

//   {
//     title: "Employees",
//     href: "/admin/users",
//     icon: UserCog,
//     roles: ["SUPERADMIN", "ADMIN"],
//   },

//   {
//     title: "Reports",
//     href: "/dashboard/reports",
//     icon: BarChart3,
//     roles: [
//       "SUPERADMIN",
//       "ADMIN",
//       "MANAGER",
//     ],
//   },

//   {
//     title: "Settings",
//     href: "/dashboard/settings",
//     icon: Settings,
//     roles: ["SUPERADMIN", "ADMIN"],
//   },
// ];

// function getInitials(
//   name?: string | null,
//   email?: string | null
// ): string {
//   const value =
//     name?.trim() ||
//     email?.trim() ||
//     "U";

//   const parts = value
//     .split(/\s+/)
//     .filter(Boolean);

//   if (parts.length >= 2) {
//     return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//   }

//   return value
//     .slice(0, 2)
//     .toUpperCase();
// }

// export default function Sidebar({
//   role,
//   name,
//   email,
// }: {
//   role: Role;
//   name?: string | null;
//   email?: string | null;
// }) {
//   const pathname = usePathname();

//   const [collapsed, setCollapsed] =
//     useState(false);

//   /*
//    * Important for hydration.
//    *
//    * During SSR we don't calculate the active
//    * navigation item. After the component mounts
//    * in the browser, we enable pathname-based
//    * active styling.
//    */
//   const [mounted, setMounted] =
//     useState(false);

//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   const visibleItems = NAV_ITEMS.filter(
//     (item) => item.roles.includes(role)
//   );

//   const initials = getInitials(
//     name,
//     email
//   );

//   return (
//     <aside className="sticky top-0 z-40 flex h-screen shrink-0 bg-[#f8f7fb]">

//       {/* =====================================================
//           MINI SIDEBAR
//       ====================================================== */}

//       <div className="flex w-[48px] shrink-0 flex-col items-center  bg-[#2c155a] py-4">

//         {/* Company */}

//         <Link
//           href="/dashboard"
//           title="Wash & Well"
//           className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#6741c8] text-white shadow-[0_7px_18px_rgba(84,32,216,0.18)] transition-all duration-200 hover:scale-105 hover:shadow-[0_9px_22px_rgba(84,32,216,0.25)]"
//         >
//           <WashingMachine
//             className="h-[19px] w-[19px]"
//             strokeWidth={1.9}
//           />
//         </Link>

//         {/* Mini utility */}

//         <div className="mt-8 flex flex-1 flex-col items-center">

//           <Link
//             href="/dashboard"
//             title="Dashboard"
//             className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#817b91] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
//           >
//             <Building2
//               className="h-[18px] w-[18px]"
//               strokeWidth={1.8}
//             />
//           </Link>

//         </div>

//         {/* User section */}

//         <div className="flex w-full flex-col items-center gap-3">

//           {/* Role */}

//           <div
//             title={role}
//             className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
//           >
//             {role}
//           </div>

//           {/* Profile */}

//           <div
//             title={name || email || "User"}
//             className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
//           >
//             {initials}
//           </div>

//           {/* Logout */}

//           <LogOutButton />

//         </div>

//       </div>

//       {/* =====================================================
//           MAIN SIDEBAR
//       ====================================================== */}

//       <div
//         className={`relative flex h-full flex-col border-r border-[#2f1d5d] bg-[#51398e] transition-[width] duration-300 ease-out ${
//           collapsed
//             ? "w-[76px]"
//             : "w-[236px]"
//         }`}
//       >

//         {/* =================================================
//             COLLAPSE BUTTON
//         ================================================== */}

//         <button
//           type="button"
//           onClick={() =>
//             setCollapsed(
//               (value) => !value
//             )
//           }
//           aria-label={
//             collapsed
//               ? "Expand sidebar"
//               : "Collapse sidebar"
//           }
//           title={
//             collapsed
//               ? "Expand sidebar"
//               : "Collapse sidebar"
//           }
//           className="absolute -right-3 top-[72px] z-50 flex h-6 w-6 items-center justify-center rounded-full border border-[#e5e0ef] bg-white text-[#8f82aa] shadow-[0_3px_10px_rgba(35,20,70,0.10)] transition-all duration-200 hover:border-[#d8cdf7] hover:bg-[#f5f1ff] hover:text-[#5420d8]"
//         >
//           {collapsed ? (
//             <ChevronRight
//               className="h-3.5 w-3.5"
//               strokeWidth={2.2}
//             />
//           ) : (
//             <ChevronLeft
//               className="h-3.5 w-3.5"
//               strokeWidth={2.2}
//             />
//           )}
//         </button>

//         {/* =================================================
//             BRAND
//         ================================================== */}

//         <div
//           className={`flex h-[76px] shrink-0 items-center ${
//             collapsed
//               ? "justify-center px-2"
//               : "px-5"
//           }`}
//         >
//           {collapsed ? (
//             <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#f0ebff] text-[#5420d8]">
//               <WashingMachine
//                 className="h-[17px] w-[17px]"
//                 strokeWidth={1.8}
//               />
//             </div>
//           ) : (
//             <div className="w-full min-w-0">

//               <h1 className="truncate text-[15px] font-bold tracking-[-0.03em] text-white">
//                 Wash & Well
//               </h1>

//               <p className="mt-1 truncate text-[9px] font-medium text-[#aaa5b3]">
//                 Laundry Management
//               </p>

//               <div className="mt-3 flex w-full items-center gap-2">
//                 <span className="h-px w-1/2 bg-white/60" />

//                 <span className="flex-1 border-t border-dotted border-white/30" />
//               </div>

//             </div>
//           )}
//         </div>

//         {/* =================================================
//             NAVIGATION
//         ================================================== */}

//         <nav
//           className={`min-h-0 flex-1 overflow-y-auto ${
//             collapsed
//               ? "px-3 py-5"
//               : "px-4 py-5"
//           }`}
//         >

//           {!collapsed && (
//             <div className="mb-3 px-2">
//               <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#c4b9da]">
//                 Workspace
//               </span>
//             </div>
//           )}

//           <div className="space-y-1.5">

//             {visibleItems.map(
//               (item) => {
//                 const Icon = item.icon;

//                 /*
//                  * Don't calculate pathname active state
//                  * during SSR.
//                  *
//                  * This prevents:
//                  *
//                  * Hydration failed because the server
//                  * rendered HTML didn't match the client.
//                  */
//                 const isActive =
//                   mounted &&
//                   (
//                     pathname === item.href ||
//                     (
//                       item.href !==
//                         "/dashboard" &&
//                       pathname.startsWith(
//                         `${item.href}/`
//                       )
//                     )
//                   );

//                 return (
//                   <Link
//                     key={item.href}
//                     href={item.href}
//                     title={
//                       collapsed
//                         ? item.title
//                         : undefined
//                     }
//                     className={`group relative flex items-center rounded-[13px] transition-all duration-200 ${
//                       collapsed
//                         ? "h-11 justify-center px-2"
//                         : "gap-3 px-3 py-[9px]"
//                     } ${
//                       isActive
//                         ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                         : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                     }`}
//                   >

//                     {/* Active indicator */}

//                     {isActive && (
//                       <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                     )}

//                     {/* Icon */}

//                     <span
//                       className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
//                         isActive
//                           ? "bg-[#f0ebff]"
//                           : "bg-transparent group-hover:bg-[#f3efff]"
//                       }`}
//                     >
//                       <Icon
//                         className={`h-[17px] w-[17px] transition-colors duration-200 ${
//                           isActive
//                             ? "text-[#5420d8]"
//                             : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                         }`}
//                         strokeWidth={1.8}
//                       />
//                     </span>

//                     {/* Text */}

//                     {!collapsed && (
//                       <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
//                         {item.title}
//                       </span>
//                     )}

//                   </Link>
//                 );
//               }
//             )}

//           </div>

//         </nav>

//         {/* =================================================
//             SYSTEM STATUS
//         ================================================== */}

//         {!collapsed ? (
//           <div className="border-t border-white/10 p-4">

//             <div className="rounded-[15px] bg-[#f1edff] p-3.5">

//               <div className="flex items-center gap-2.5">

//                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#5420d8] shadow-sm">
//                   <WashingMachine
//                     className="h-4 w-4"
//                     strokeWidth={1.8}
//                   />
//                 </div>

//                 <div className="min-w-0">

//                   <p className="truncate text-[10px] font-bold text-[#30264a]">
//                     System online
//                   </p>

//                   <p className="mt-0.5 truncate text-[8px] text-[#89809b]">
//                     Everything is running smoothly.
//                   </p>

//                 </div>

//               </div>

//               <div className="mt-3 flex items-center gap-1.5">

//                 <span className="h-1.5 w-1.5 rounded-full bg-[#43c889]" />

//                 <span className="text-[8px] font-semibold text-[#777083]">
//                   All services operational
//                 </span>

//               </div>

//             </div>

//           </div>
//         ) : (
//           <div className="flex justify-center border-t border-white/10 p-4">

//             <span
//               title="System online"
//               className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.4)]"
//             />

//           </div>
//         )}

//       </div>

//     </aside>
//   );
// }








"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Truck,
  WashingMachine,
  PackageCheck,
  Boxes,
  UserCog,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Building2,
  Building,
  SlidersHorizontal,
  UserRound,
  UserRoundPlus,
  ClipboardList,
  PlusCircle,
  CalendarClock,
  Route,
  LoaderCircle,
  BadgeCheck,
  Package,
  ArrowDownUp,
  ContactRound,
  ShieldCheck,
  FileBarChart,
  Activity,
  Settings2,
  Shield,
} from "lucide-react";

import LogOutButton from "./auth/logout-button";

type Role =
  | "SUPERADMIN"
  | "ADMIN"
  | "MANAGER"
  | "CASHIER"
  | "STAFF"
  | "INVENTORY";

type SubItem = {
  title: string;
  href: string;
  icon: React.ElementType;
  roles: Role[];
};

type NavItem = {
  title: string;
  href?: string;
  icon: React.ElementType;
  roles: Role[];
  children?: SubItem[];
};

const ALL_ROLES: Role[] = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
  "INVENTORY",
];

const MANAGEMENT_ROLES: Role[] = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
];

const STAFF_ROLES: Role[] = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
  "STAFF",
];

const CUSTOMER_ROLES: Role[] = [
  "SUPERADMIN",
  "ADMIN",
  "MANAGER",
  "CASHIER",
  "STAFF",
];

const NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ALL_ROLES,
  },

  // =========================================================
  // COMPANIES
  // =========================================================

  {
    title: "Companies",
    icon: Building2,
    roles: ["SUPERADMIN"],
    children: [
      {
        title: "Company List",
        href: "/admin/companies",
        icon: Building,
        roles: ["SUPERADMIN"],
      },
      {
        title: "Company Create",
        href: "/admin/companies/new",
        icon: SlidersHorizontal,
        roles: ["SUPERADMIN"],
      },
    ],
  },

  // =========================================================
  // CUSTOMERS
  // =========================================================

  {
    title: "Customers",
    icon: Users,
    roles: CUSTOMER_ROLES,
    children: [
      {
        title: "All Customers",
        href: "/dashboard/customers",
        icon: UserRound,
        roles: CUSTOMER_ROLES,
      },
      {
        title: "Customer Groups",
        href: "/dashboard/customers/groups",
        icon: ContactRound,
        roles: CUSTOMER_ROLES,
      },
    ],
  },

  // =========================================================
  // ORDERS
  // =========================================================

  {
    title: "Orders",
    icon: ShoppingBag,
    roles: CUSTOMER_ROLES,
    children: [
      {
        title: "All Orders",
        href: "/dashboard/orders",
        icon: ClipboardList,
        roles: CUSTOMER_ROLES,
      },
      {
        title: "New Order",
        href: "/dashboard/orders/new",
        icon: PlusCircle,
        roles: CUSTOMER_ROLES,
      },
    ],
  },

  // =========================================================
  // PICKUP & DELIVERY
  // =========================================================

  {
    title: "Pickup & Delivery",
    icon: Truck,
    roles: STAFF_ROLES,
    children: [
      {
        title: "Pickup Schedule",
        href: "/dashboard/pickup-delivery/pickup",
        icon: CalendarClock,
        roles: STAFF_ROLES,
      },
      {
        title: "Delivery Schedule",
        href: "/dashboard/pickup-delivery/delivery",
        icon: Route,
        roles: STAFF_ROLES,
      },
    ],
  },

  // =========================================================
  // LAUNDRY PROCESSING
  // =========================================================

  {
    title: "Laundry Processing",
    icon: WashingMachine,
    roles: [
      "SUPERADMIN",
      "ADMIN",
      "MANAGER",
      "STAFF",
      "INVENTORY",
    ],
    children: [
      {
        title: "Washing",
        href: "/dashboard/processing/washing",
        icon: LoaderCircle,
        roles: [
          "SUPERADMIN",
          "ADMIN",
          "MANAGER",
          "STAFF",
          "INVENTORY",
        ],
      },
      {
        title: "Quality Check",
        href: "/dashboard/processing/quality-check",
        icon: BadgeCheck,
        roles: [
          "SUPERADMIN",
          "ADMIN",
          "MANAGER",
          "STAFF",
        ],
      },
    ],
  },

  // =========================================================
  // READY / DELIVERY
  // =========================================================

  {
    title: "Ready / Delivery",
    icon: PackageCheck,
    roles: CUSTOMER_ROLES,
    children: [
      {
        title: "Ready Orders",
        href: "/dashboard/ready-delivery/ready",
        icon: PackageCheck,
        roles: CUSTOMER_ROLES,
      },
      {
        title: "Delivered Orders",
        href: "/dashboard/ready-delivery/delivered",
        icon: BadgeCheck,
        roles: CUSTOMER_ROLES,
      },
    ],
  },

  // =========================================================
  // INVENTORY
  // =========================================================

  {
    title: "Inventory",
    icon: Boxes,
    roles: [
      "SUPERADMIN",
      "ADMIN",
      "MANAGER",
      "INVENTORY",
    ],
    children: [
      {
        title: "Stock",
        href: "/dashboard/inventory/stock",
        icon: Package,
        roles: [
          "SUPERADMIN",
          "ADMIN",
          "MANAGER",
          "INVENTORY",
        ],
      },
      {
        title: "Stock Movements",
        href: "/dashboard/inventory/movements",
        icon: ArrowDownUp,
        roles: [
          "SUPERADMIN",
          "ADMIN",
          "MANAGER",
          "INVENTORY",
        ],
      },
    ],
  },

  // =========================================================
  // EMPLOYEES
  // =========================================================

  {
    title: "Employees",
    icon: UserCog,
    roles: ["SUPERADMIN", "ADMIN"],
    children: [
      {
        title: "All Employees",
        href: "/admin/users",
        icon: UserRound,
        roles: ["SUPERADMIN", "ADMIN"],
      },
      {
        title: "Roles & Permissions",
        href: "/admin/users/roles",
        icon: ShieldCheck,
        roles: ["SUPERADMIN", "ADMIN"],
      },
    ],
  },

  // =========================================================
  // REPORTS
  // =========================================================

  {
    title: "Reports",
    icon: BarChart3,
    roles: MANAGEMENT_ROLES,
    children: [
      {
        title: "Sales Reports",
        href: "/dashboard/reports/sales",
        icon: FileBarChart,
        roles: MANAGEMENT_ROLES,
      },
      {
        title: "Operations Reports",
        href: "/dashboard/reports/operations",
        icon: Activity,
        roles: MANAGEMENT_ROLES,
      },
    ],
  },

  // =========================================================
  // SETTINGS
  // =========================================================

  {
    title: "Settings",
    icon: Settings,
    roles: ["SUPERADMIN", "ADMIN"],
    children: [
      {
        title: "General Settings",
        href: "/dashboard/settings/general",
        icon: Settings2,
        roles: ["SUPERADMIN", "ADMIN"],
      },
      {
        title: "System Settings",
        href: "/dashboard/settings/system",
        icon: Shield,
        roles: ["SUPERADMIN", "ADMIN"],
      },
    ],
  },
];

function getInitials(
  name?: string | null,
  email?: string | null
): string {
  const value =
    name?.trim() ||
    email?.trim() ||
    "U";

  const parts = value
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return value.slice(0, 2).toUpperCase();
}

export default function Sidebar({
  role,
  name,
  email,
}: {
  role: Role;
  name?: string | null;
  email?: string | null;
}) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] =
    useState(false);

  const [mounted, setMounted] =
    useState(false);

  const [openMenus, setOpenMenus] =
    useState<Record<string, boolean>>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  /*
   * Automatically open the parent menu when
   * the current URL belongs to one of its children.
   */
  useEffect(() => {
    if (!mounted) return;

    const activeParents: Record<string, boolean> = {};

    NAV_ITEMS.forEach((item) => {
      if (!item.children) return;

      const hasActiveChild = item.children.some(
        (child) =>
          pathname === child.href ||
          pathname.startsWith(`${child.href}/`)
      );

      if (hasActiveChild) {
        activeParents[item.title] = true;
      }
    });

    if (Object.keys(activeParents).length > 0) {
      setOpenMenus((current) => ({
        ...current,
        ...activeParents,
      }));
    }
  }, [pathname, mounted]);

  const toggleMenu = (title: string) => {
    setOpenMenus((current) => ({
      ...current,
      [title]: !current[title],
    }));
  };

  const visibleItems = NAV_ITEMS.filter(
    (item) => item.roles.includes(role)
  );

  const initials = getInitials(name, email);

  return (
    <aside className="sticky top-0 z-40 flex h-screen shrink-0 bg-[#f8f7fb]">

      {/* =====================================================
          MINI SIDEBAR
      ====================================================== */}

      <div className="flex w-[48px] shrink-0 flex-col items-center bg-[#2c155a] py-4">

        <Link
          href="/dashboard"
          title="Wash & Well"
          className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#6741c8] text-white shadow-[0_7px_18px_rgba(84,32,216,0.18)] transition-all duration-200 hover:scale-105 hover:shadow-[0_9px_22px_rgba(84,32,216,0.25)]"
        >
          <WashingMachine
            className="h-[19px] w-[19px]"
            strokeWidth={1.9}
          />
        </Link>

        <div className="mt-8 flex flex-1 flex-col items-center">
          <Link
            href="/dashboard"
            title="Dashboard"
            className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#817b91] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
          >
            <Building2
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
            />
          </Link>
        </div>

        <div className="flex w-full flex-col items-center gap-3">

          <div
            title={role}
            className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
          >
            {role}
          </div>

          <div
            title={name || email || "User"}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
          >
            {initials}
          </div>

          <LogOutButton />

        </div>

      </div>

      {/* =====================================================
          MAIN SIDEBAR
      ====================================================== */}

      <div
        className={`relative flex h-full flex-col border-r border-[#2f1d5d] bg-[#51398e] transition-[width] duration-300 ease-out ${
          collapsed ? "w-[76px]" : "w-[236px]"
        }`}
      >

        {/* COLLAPSE */}

        <button
          type="button"
          onClick={() =>
            setCollapsed((value) => !value)
          }
          aria-label={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          title={
            collapsed
              ? "Expand sidebar"
              : "Collapse sidebar"
          }
          className="absolute -right-3 top-[72px] z-50 flex h-6 w-6 items-center justify-center rounded-full border border-[#e5e0ef] bg-white text-[#8f82aa] shadow-[0_3px_10px_rgba(35,20,70,0.10)] transition-all duration-200 hover:border-[#d8cdf7] hover:bg-[#f5f1ff] hover:text-[#5420d8]"
        >
          {collapsed ? (
            <ChevronRight className="h-3.5 w-3.5" />
          ) : (
            <ChevronLeft className="h-3.5 w-3.5" />
          )}
        </button>

        {/* BRAND */}

        <div
          className={`flex h-[76px] shrink-0 items-center ${
            collapsed
              ? "justify-center px-2"
              : "px-5"
          }`}
        >
          {collapsed ? (
            <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#f0ebff] text-[#5420d8]">
              <WashingMachine
                className="h-[17px] w-[17px]"
                strokeWidth={1.8}
              />
            </div>
          ) : (
            <div className="w-full min-w-0">

              <h1 className="truncate text-[15px] font-bold tracking-[-0.03em] text-white">
                Wash & Well
              </h1>

              <p className="mt-1 truncate text-[9px] font-medium text-[#aaa5b3]">
                Laundry Management
              </p>

              <div className="mt-3 flex w-full items-center gap-2">
                <span className="h-px w-1/2 bg-white/60" />
                <span className="flex-1 border-t border-dotted border-white/30" />
              </div>

            </div>
          )}
        </div>

        {/* NAVIGATION */}

        <nav
          className={`min-h-0 flex-1 overflow-y-auto ${
            collapsed
              ? "px-3 py-5"
              : "px-4 py-5"
          }`}
        >

          {!collapsed && (
            <div className="mb-3 px-2">
              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#c4b9da]">
                Workspace
              </span>
            </div>
          )}

          <div className="space-y-1.5">

            {visibleItems.map((item) => {

              const Icon = item.icon;

              const hasChildren =
                Boolean(item.children);

              const visibleChildren =
                item.children?.filter((child) =>
                  child.roles.includes(role)
                ) ?? [];

              const isParentActive =
                mounted &&
                visibleChildren.some(
                  (child) =>
                    pathname === child.href ||
                    pathname.startsWith(
                      `${child.href}/`
                    )
                );

              const isDirectActive =
                mounted &&
                item.href &&
                (
                  pathname === item.href ||
                  (
                    item.href !== "/dashboard" &&
                    pathname.startsWith(
                      `${item.href}/`
                    )
                  )
                );

              const isActive =
                isParentActive ||
                isDirectActive;

              const isOpen =
                openMenus[item.title] ?? false;

              /*
               * COLLAPSED SIDEBAR
               *
               * Parent becomes a normal link to
               * the first child when collapsed.
               */
              if (
                collapsed &&
                hasChildren
              ) {
                return (
                  <Link
                    key={item.title}
                    href={
                      visibleChildren[0]?.href ??
                      "#"
                    }
                    title={item.title}
                    className={`group relative flex h-11 items-center justify-center rounded-[13px] transition-all duration-200 ${
                      isActive
                        ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
                        : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
                    }`}
                  >

                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
                    )}

                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-[9px] ${
                        isActive
                          ? "bg-[#f0ebff]"
                          : "group-hover:bg-[#f3efff]"
                      }`}
                    >
                      <Icon
                        className={
                          isActive
                            ? "text-[#5420d8]"
                            : "text-[#d9d7db] group-hover:text-[#5420d8]"
                        }
                        size={17}
                        strokeWidth={1.8}
                      />
                    </span>

                  </Link>
                );
              }

              /*
               * NORMAL PARENT ITEM
               */

              if (hasChildren) {
                return (
                  <div key={item.title}>

                    <button
                      type="button"
                      onClick={() =>
                        toggleMenu(item.title)
                      }
                      className={`group relative flex w-full items-center gap-3 rounded-[13px] px-3 py-[9px] text-left transition-all duration-200 ${
                        isActive
                          ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
                          : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
                      }`}
                    >

                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
                      )}

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all ${
                          isActive
                            ? "bg-[#f0ebff]"
                            : "bg-transparent group-hover:bg-[#f3efff]"
                        }`}
                      >
                        <Icon
                          className={
                            isActive
                              ? "text-[#5420d8]"
                              : "text-[#d9d7db] group-hover:text-[#5420d8]"
                          }
                          size={17}
                          strokeWidth={1.8}
                        />
                      </span>

                      <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                        {item.title}
                      </span>

                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
                          isOpen
                            ? "rotate-180"
                            : ""
                        } ${
                          isActive
                            ? "text-[#5420d8]"
                            : "text-[#c9c0d9] group-hover:text-[#5420d8]"
                        }`}
                        strokeWidth={2}
                      />

                    </button>

                    {/* =================================================
                        SUB MENU
                    ================================================== */}

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0"
                      }`}
                    >

                      <div className="min-h-0 overflow-hidden">

                        <div className="relative ml-[27px] border-l border-white/15 py-1 pl-3">

                          {visibleChildren.map(
                            (child) => {

                              const ChildIcon =
                                child.icon;

                              const childActive =
                                mounted &&
                                (
                                  pathname ===
                                    child.href ||
                                  pathname.startsWith(
                                    `${child.href}/`
                                  )
                                );

                              return (
                                <Link
                                  key={child.href}
                                  href={child.href}
                                  className={`group relative mb-1 flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 transition-all duration-200 ${
                                    childActive
                                      ? "bg-white text-[#5420d8] shadow-[0_3px_10px_rgba(54,30,100,0.05)]"
                                      : "text-[#d9d1e8] hover:bg-white hover:text-[#5420d8]"
                                  }`}
                                >

                                  <span
                                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] ${
                                      childActive
                                        ? "bg-[#f0ebff]"
                                        : "bg-transparent group-hover:bg-[#f3efff]"
                                    }`}
                                  >
                                    <ChildIcon
                                      className={
                                        childActive
                                          ? "text-[#5420d8]"
                                          : "text-[#c9c1d8] group-hover:text-[#5420d8]"
                                      }
                                      size={13}
                                      strokeWidth={1.8}
                                    />
                                  </span>

                                  <span className="truncate text-[10px] font-medium">
                                    {child.title}
                                  </span>

                                </Link>
                              );
                            }
                          )}

                        </div>

                      </div>

                    </div>

                  </div>
                );
              }

              /*
               * NORMAL DIRECT LINK
               */

              return (
                <Link
                  key={item.href}
                  href={item.href ?? "#"}
                  className={`group relative flex items-center gap-3 rounded-[13px] px-3 py-[9px] transition-all duration-200 ${
                    isActive
                      ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
                      : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
                  }`}
                >

                  {isActive && (
                    <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
                  )}

                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
                      isActive
                        ? "bg-[#f0ebff]"
                        : "group-hover:bg-[#f3efff]"
                    }`}
                  >
                    <Icon
                      className={
                        isActive
                          ? "text-[#5420d8]"
                          : "text-[#d9d7db] group-hover:text-[#5420d8]"
                      }
                      size={17}
                      strokeWidth={1.8}
                    />
                  </span>

                  <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                    {item.title}
                  </span>

                </Link>
              );
            })}

          </div>

        </nav>

        {/* SYSTEM STATUS */}

        {!collapsed ? (
          <div className="border-t border-white/10 p-4">

            <div className="rounded-[15px] bg-[#f1edff] p-3.5">

              <div className="flex items-center gap-2.5">

                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#5420d8] shadow-sm">
                  <WashingMachine
                    className="h-4 w-4"
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">

                  <p className="truncate text-[10px] font-bold text-[#30264a]">
                    System online
                  </p>

                  <p className="mt-0.5 truncate text-[8px] text-[#89809b]">
                    Everything is running smoothly.
                  </p>

                </div>

              </div>

              <div className="mt-3 flex items-center gap-1.5">

                <span className="h-1.5 w-1.5 rounded-full bg-[#43c889]" />

                <span className="text-[8px] font-semibold text-[#777083]">
                  All services operational
                </span>

              </div>

            </div>

          </div>
        ) : (
          <div className="flex justify-center border-t border-white/10 p-4">
            <span
              title="System online"
              className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.4)]"
            />
          </div>
        )}

      </div>

    </aside>
  );
}
