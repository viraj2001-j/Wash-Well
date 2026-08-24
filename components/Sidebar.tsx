


// "use client";

// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { useEffect, useState } from "react";
// import {
//   LayoutDashboard,
//   ShoppingBag,
//   ClipboardList,
//   Clock,
//   Truck,
//   WashingMachine,
//   PackageCheck,
//   Users,
//   Store,
//   UserCheck,
//   History,
//   Route,
//   CalendarClock,
//   CreditCard,
//   FileText,
//   DollarSign,
//   AlertCircle,
//   Settings,
//   Package,
//   Tag,
//   UserPlus,
//   ShieldCheck,
//   BarChart3,
//   TrendingUp,
//   FileBarChart,
//   Scale,
//   BadgeCheck,
//   PieChart,
//   Activity,
//   ChevronLeft,
//   ChevronRight,
//   ChevronDown,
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

// type SubItem = {
//   title: string;
//   href: string;
//   icon: any;
//   roles: Role[];
// };

// type NavItem = {
//   title: string;
//   href?: string;
//   icon: any;
//   roles: Role[];
//   children?: SubItem[];
// };

// const ADMIN_ROLES: Role[] = ["SUPERADMIN", "ADMIN"];

// const NAV_ITEMS: NavItem[] = [
//   // =========================================================
//   // DASHBOARD
//   // =========================================================
//   {
//     title: "Dashboard",
//     href: "/dashboard",
//     icon: LayoutDashboard,
//     roles: ADMIN_ROLES,
//   },

//   // =========================================================
//   // OPERATIONS
//   // =========================================================
//   {
//     title: "OPERATIONS",
//     icon: ShoppingBag,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Orders",
//         href: "/dashboard/orders",
//         icon: ClipboardList,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Pending Approval",
//         href: "/dashboard/orders/pending-approval",
//         icon: Clock,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Collections",
//         href: "/dashboard/collections",
//         icon: Truck,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Laundry Processing",
//         href: "/dashboard/laundry-processing",
//         icon: WashingMachine,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Deliveries",
//         href: "/dashboard/deliveries",
//         icon: PackageCheck,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // CUSTOMERS
//   // =========================================================
//   {
//     title: "CUSTOMERS",
//     icon: Users,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Customers",
//         href: "/dashboard/customers",
//         icon: Store,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Customer Visits",
//         href: "/dashboard/customers/visits",
//         icon: UserCheck,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Customer History",
//         href: "/dashboard/customers/history",
//         icon: History,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // ROUTES
//   // =========================================================
//   {
//     title: "ROUTES",
//     icon: Route,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Routes",
//         href: "/dashboard/routes",
//         icon: Route,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Route Customers",
//         href: "/dashboard/routes/customers",
//         icon: Users,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Daily Assignments",
//         href: "/dashboard/routes/daily-assignments",
//         icon: CalendarClock,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // BILLING
//   // =========================================================
//   {
//     title: "BILLING",
//     icon: CreditCard,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Invoices",
//         href: "/dashboard/billing/invoices",
//         icon: FileText,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Payments",
//         href: "/dashboard/billing/payments",
//         icon: DollarSign,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Outstanding",
//         href: "/dashboard/billing/outstanding",
//         icon: AlertCircle,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Payment History",
//         href: "/dashboard/billing/payment-history",
//         icon: History,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // MANAGEMENT
//   // =========================================================
//   {
//     title: "MANAGEMENT",
//     icon: Settings,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Services",
//         href: "/dashboard/management/services",
//         icon: Package,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Pricing",
//         href: "/dashboard/management/pricing",
//         icon: Tag,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Users",
//         href: "/admin/users",
//         icon: UserPlus,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Roles & Permissions",
//         href: "/admin/users/roles",
//         icon: ShieldCheck,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // REPORTS
//   // =========================================================
//   {
//     title: "REPORTS",
//     icon: BarChart3,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Sales",
//         href: "/dashboard/reports/sales",
//         icon: TrendingUp,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Orders",
//         href: "/dashboard/reports/orders",
//         icon: FileBarChart,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "KG",
//         href: "/dashboard/reports/kg",
//         icon: Scale,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "REF Performance",
//         href: "/dashboard/reports/ref-performance",
//         icon: BadgeCheck,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Driver Performance",
//         href: "/dashboard/reports/driver-performance",
//         icon: Truck,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Route Performance",
//         href: "/dashboard/reports/route-performance",
//         icon: Route,
//         roles: ADMIN_ROLES,
//       },
//       {
//         title: "Financial Reports",
//         href: "/dashboard/reports/financial-reports",
//         icon: PieChart,
//         roles: ADMIN_ROLES,
//       },
//     ],
//   },

//   // =========================================================
//   // HISTORY
//   // =========================================================
//   {
//     title: "HISTORY",
//     icon: History,
//     roles: ADMIN_ROLES,
//     children: [
//       {
//         title: "Activity History",
//         href: "/admin/audit-logs",
//         icon: Activity,
//         roles: ADMIN_ROLES,
//       },
//     ],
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

//   const [mounted, setMounted] =
//     useState(false);

//   const [openMenus, setOpenMenus] =
//     useState<Record<string, boolean>>({});

//   useEffect(() => {
//     queueMicrotask(() => {
//       setMounted(true);
//     });
//   }, []);

//   /*
//    * Automatically open the parent menu when
//    * the current URL belongs to one of its children.
//    */
//   useEffect(() => {
//     if (!mounted) return;

//     const activeParents: Record<string, boolean> = {};

//     NAV_ITEMS.forEach((item) => {
//       if (!item.children) return;

//       const hasActiveChild = item.children.some(
//         (child) =>
//           pathname === child.href ||
//           pathname.startsWith(`${child.href}/`)
//       );

//       if (hasActiveChild) {
//         activeParents[item.title] = true;
//       }
//     });

//     if (Object.keys(activeParents).length > 0) {
//       queueMicrotask(() => {
//         setOpenMenus((current) => ({
//           ...current,
//           ...activeParents,
//         }));
//       });
//     }
//   }, [pathname, mounted]);

//   const toggleMenu = (title: string) => {
//     setOpenMenus((current) => ({
//       ...current,
//       [title]: !current[title],
//     }));
//   };

//   const visibleItems = NAV_ITEMS.filter(
//     (item) => item.roles.includes(role)
//   );

//   const initials = getInitials(name, email);

//   return (
//     <aside className="sticky top-0 z-40 flex h-screen shrink-0 bg-[#f8f7fb]">

//       {/* =====================================================
//           MINI SIDEBAR
//       ====================================================== */}

//       <div className="flex w-[48px] shrink-0 flex-col items-center bg-[#2c155a] py-4">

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

//         <div className="flex w-full flex-col items-center gap-3">

//           <div
//             title={role}
//             className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
//           >
//             {role}
//           </div>

//           <div
//             title={name || email || "User"}
//             className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
//           >
//             {initials}
//           </div>

//           <LogOutButton />

//         </div>

//       </div>

//       {/* =====================================================
//           MAIN SIDEBAR
//       ====================================================== */}

//       <div
//         className={`relative flex h-full flex-col border-r border-[#2f1d5d] bg-[#51398e] transition-[width] duration-300 ease-out ${
//           collapsed ? "w-[76px]" : "w-[236px]"
//         }`}
//       >

//         {/* COLLAPSE */}

//         <button
//           type="button"
//           onClick={() =>
//             setCollapsed((value) => !value)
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
//             <ChevronRight className="h-3.5 w-3.5" />
//           ) : (
//             <ChevronLeft className="h-3.5 w-3.5" />
//           )}
//         </button>

//         {/* BRAND */}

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

//         {/* NAVIGATION */}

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

//             {visibleItems.map((item) => {

//               const Icon = item.icon;

//               const hasChildren =
//                 Boolean(item.children);

//               const visibleChildren =
//                 item.children?.filter((child) =>
//                   child.roles.includes(role)
//                 ) ?? [];

//               const isParentActive =
//                 mounted &&
//                 visibleChildren.some(
//                   (child) =>
//                     pathname === child.href ||
//                     pathname.startsWith(
//                       `${child.href}/`
//                     )
//                 );

//               const isDirectActive =
//                 mounted &&
//                 item.href &&
//                 (
//                   pathname === item.href ||
//                   (
//                     item.href !== "/dashboard" &&
//                     pathname.startsWith(
//                       `${item.href}/`
//                     )
//                   )
//                 );

//               const isActive =
//                 isParentActive ||
//                 isDirectActive;

//               const isOpen =
//                 openMenus[item.title] ?? false;

//               /*
//                * COLLAPSED SIDEBAR
//                *
//                * Parent becomes a normal link to
//                * the first child when collapsed.
//                */
//               if (
//                 collapsed &&
//                 hasChildren
//               ) {
//                 return (
//                   <Link
//                     key={item.title}
//                     href={
//                       visibleChildren[0]?.href ??
//                       "#"
//                     }
//                     title={item.title}
//                     className={`group relative flex h-11 items-center justify-center rounded-[13px] transition-all duration-200 ${
//                       isActive
//                         ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                         : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                     }`}
//                   >

//                     {isActive && (
//                       <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                     )}

//                     <span
//                       className={`flex h-8 w-8 items-center justify-center rounded-[9px] ${
//                         isActive
//                           ? "bg-[#f0ebff]"
//                           : "group-hover:bg-[#f3efff]"
//                       }`}
//                     >
//                       <Icon
//                         className={
//                           isActive
//                             ? "text-[#5420d8]"
//                             : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                         }
//                         size={17}
//                         strokeWidth={1.8}
//                       />
//                     </span>

//                   </Link>
//                 );
//               }

//               /*
//                * NORMAL PARENT ITEM
//                */

//               if (hasChildren) {
//                 return (
//                   <div key={item.title}>

//                     <button
//                       type="button"
//                       onClick={() =>
//                         toggleMenu(item.title)
//                       }
//                       className={`group relative flex w-full items-center gap-3 rounded-[13px] px-3 py-[9px] text-left transition-all duration-200 ${
//                         isActive
//                           ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                           : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                       }`}
//                     >

//                       {isActive && (
//                         <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                       )}

//                       <span
//                         className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all ${
//                           isActive
//                             ? "bg-[#f0ebff]"
//                             : "bg-transparent group-hover:bg-[#f3efff]"
//                         }`}
//                       >
//                         <Icon
//                           className={
//                             isActive
//                               ? "text-[#5420d8]"
//                               : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                           }
//                           size={17}
//                           strokeWidth={1.8}
//                         />
//                       </span>

//                       <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
//                         {item.title}
//                       </span>

//                       <ChevronDown
//                         className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${
//                           isOpen
//                             ? "rotate-180"
//                             : ""
//                         } ${
//                           isActive
//                             ? "text-[#5420d8]"
//                             : "text-[#c9c0d9] group-hover:text-[#5420d8]"
//                         }`}
//                         strokeWidth={2}
//                       />

//                     </button>

//                     {/* =================================================
//                         SUB MENU
//                     ================================================== */}

//                     <div
//                       className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
//                         isOpen
//                           ? "grid-rows-[1fr] opacity-100"
//                           : "grid-rows-[0fr] opacity-0"
//                       }`}
//                     >

//                       <div className="min-h-0 overflow-hidden">

//                         <div className="relative ml-[27px] border-l border-white/15 py-1 pl-3">

//                           {visibleChildren.map(
//                             (child) => {

//                               const ChildIcon =
//                                 child.icon;

//                               const childActive =
//                                 mounted &&
//                                 (
//                                   pathname ===
//                                     child.href ||
//                                   pathname.startsWith(
//                                     `${child.href}/`
//                                   )
//                                 );

//                               return (
//                                 <Link
//                                   key={child.href}
//                                   href={child.href}
//                                   className={`group relative mb-1 flex items-center gap-2.5 rounded-[10px] px-2.5 py-2 transition-all duration-200 ${
//                                     childActive
//                                       ? "bg-white text-[#5420d8] shadow-[0_3px_10px_rgba(54,30,100,0.05)]"
//                                       : "text-[#d9d1e8] hover:bg-white hover:text-[#5420d8]"
//                                   }`}
//                                 >

//                                   <span
//                                     className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[7px] ${
//                                       childActive
//                                         ? "bg-[#f0ebff]"
//                                         : "bg-transparent group-hover:bg-[#f3efff]"
//                                     }`}
//                                   >
//                                     <ChildIcon
//                                       className={
//                                         childActive
//                                           ? "text-[#5420d8]"
//                                           : "text-[#c9c1d8] group-hover:text-[#5420d8]"
//                                       }
//                                       size={13}
//                                       strokeWidth={1.8}
//                                     />
//                                   </span>

//                                   <span className="truncate text-[10px] font-medium">
//                                     {child.title}
//                                   </span>

//                                 </Link>
//                               );
//                             }
//                           )}

//                         </div>

//                       </div>

//                     </div>

//                   </div>
//                 );
//               }

//               /*
//                * NORMAL DIRECT LINK
//                */

//               return (
//                 <Link
//                   key={item.href}
//                   href={item.href ?? "#"}
//                   className={`group relative flex items-center gap-3 rounded-[13px] px-3 py-[9px] transition-all duration-200 ${
//                     isActive
//                       ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                       : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                   }`}
//                 >

//                   {isActive && (
//                     <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                   )}

//                   <span
//                     className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] ${
//                       isActive
//                         ? "bg-[#f0ebff]"
//                         : "group-hover:bg-[#f3efff]"
//                     }`}
//                   >
//                     <Icon
//                       className={
//                         isActive
//                           ? "text-[#5420d8]"
//                           : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                       }
//                       size={17}
//                       strokeWidth={1.8}
//                     />
//                   </span>

//                   <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
//                     {item.title}
//                   </span>

//                 </Link>
//               );
//             })}

//           </div>

//         </nav>

//         {/* SYSTEM STATUS */}

//         {/* {!collapsed ? (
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
//         )} */}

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

  return value
    .slice(0, 2)
    .toUpperCase();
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
    queueMicrotask(() => {
      setMounted(true);
    });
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
      queueMicrotask(() => {
        setOpenMenus((current) => ({
          ...current,
          ...activeParents,
        }));
      });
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
