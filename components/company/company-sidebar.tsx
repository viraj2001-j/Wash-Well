// // // "use client";

// // // // ============================================================
// // // // COMPANY SIDEBAR & ROLE ACCESS - START
// // // // Added for company-specific navigation and role-based access
// // // // ============================================================

// // // import React, { useState } from "react";
// // // import Link from "next/link";
// // // import { usePathname } from "next/navigation";
// // // import { Role } from "@/app/generated/prisma/client";
// // // import {
// // //   Building2,
// // //   Menu,
// // //   X,
// // //   LogOut,
// // //   Shield,
// // //   Palette,
// // //   ChevronRight,
// // // } from "lucide-react";

// // // import { getCompanyNavItems } from "@/lib/auth/company-navigation";
// // // import { useCompanyTheme } from "@/components/company-theme/company-theme-provider";

// // // interface CompanySidebarProps {
// // //   company: {
// // //     id: string;
// // //     name: string;
// // //     code: string;
// // //     slug: string;
// // //     logo?: string | null;
// // //   };
// // //   user: {
// // //     id: string;
// // //     email: string;
// // //     name?: string | null;
// // //     role: Role;
// // //   };
// // //   companyUserRole?: Role | null;
// // //   isSuperAdminOverride?: boolean;
// // // }

// // // export function CompanySidebar({
// // //   company,
// // //   user,
// // //   companyUserRole,
// // //   isSuperAdminOverride,
// // // }: CompanySidebarProps) {
// // //   const pathname = usePathname();
// // //   const [mobileOpen, setMobileOpen] = useState(false);
// // //   const { setIsDrawerOpen, isDrawerOpen } = useCompanyTheme();

// // //   const activeRole = companyUserRole || user.role;
// // //   const navItems = getCompanyNavItems(activeRole, company.slug);

// // //   const sidebarContent = (
// // //     <div className="flex h-full w-64 flex-col justify-between border-r border-[#e9e4f1] bg-white p-5 shadow-[4px_0_24px_rgba(20,15,40,0.02)]">
// // //       {/* Top Header: Company Identity */}
// // //       <div>
// // //         <div className="flex items-center gap-3 border-b border-[#f0ecf6] pb-5">
// // //           {company.logo ? (
// // //             <img
// // //               src={company.logo}
// // //               alt={company.name}
// // //               className="h-10 w-10 rounded-xl object-cover shadow-sm"
// // //             />
// // //           ) : (
// // //             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#5420d8] text-white shadow-sm font-bold text-sm">
// // //               {company.name.charAt(0).toUpperCase()}
// // //             </div>
// // //           )}

// // //           <div className="min-w-0 flex-1">
// // //             <h2 className="truncate text-sm font-bold text-[#17141f]">
// // //               {company.name}
// // //             </h2>
// // //             <div className="mt-0.5 flex items-center gap-1.5">
// // //               <span className="rounded bg-[#f1edff] px-1.5 py-0.5 text-[9px] font-mono font-bold text-[#5420d8]">
// // //                 {company.code}
// // //               </span>
// // //             </div>
// // //           </div>
// // //         </div>

// // //         {/* SuperAdmin Override Banner indicator in sidebar */}
// // //         {isSuperAdminOverride && (
// // //           <div className="mt-4 rounded-xl border border-purple-200 bg-purple-50 p-2.5 text-[10px] font-semibold text-purple-900">
// // //             <div className="flex items-center gap-1.5">
// // //               <Shield className="h-3.5 w-3.5 text-purple-600" />
// // //               <span>Super Admin Support</span>
// // //             </div>
// // //           </div>
// // //         )}

// // //         {/* Navigation Items */}
// // //         <nav className="mt-6 space-y-1.5">
// // //           <p className="mb-2 px-2 text-[9px] font-bold uppercase tracking-wider text-gray-400">
// // //             Workspace Menu
// // //           </p>

// // //           {navItems.map((item) => {
// // //             const Icon = item.icon;
// // //             const isActive =
// // //               pathname === item.href ||
// // //               (item.key !== "dashboard" && pathname.startsWith(item.href));

// // //             return (
// // //               <Link
// // //                 key={item.key}
// // //                 href={item.href}
// // //                 onClick={() => setMobileOpen(false)}
// // //                 className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
// // //                   isActive
// // //                     ? "bg-[#5420d8] text-white shadow-md shadow-[#5420d8]/20"
// // //                     : "text-[#514a5d] hover:bg-[#f7f5fd] hover:text-[#17141f]"
// // //                 }`}
// // //               >
// // //                 <div className="flex items-center gap-2.5">
// // //                   <Icon
// // //                     className={`h-4 w-4 transition ${
// // //                       isActive
// // //                         ? "text-white"
// // //                         : "text-[#777080] group-hover:text-[#5420d8]"
// // //                     }`}
// // //                   />
// // //                   <span>{item.title}</span>
// // //                 </div>

// // //                 {isActive && (
// // //                   <ChevronRight className="h-3.5 w-3.5 text-white/80" />
// // //                 )}
// // //               </Link>
// // //             );
// // //           })}
// // //         </nav>
// // //       </div>

// // //       {/* Bottom Footer: Theme Trigger & User Profile */}
// // //       <div className="space-y-3.5 border-t border-[#f0ecf6] pt-4">
// // //         {/* Customize Theme button */}
// // //         <button
// // //           type="button"
// // //           onClick={() => setIsDrawerOpen(!isDrawerOpen)}
// // //           className="flex w-full items-center justify-between rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-[#322b3c] shadow-sm transition hover:bg-[#f9f8fc]"
// // //         >
// // //           <div className="flex items-center gap-2">
// // //             <Palette className="h-4 w-4 text-[#5420d8]" />
// // //             <span>Customize Theme</span>
// // //           </div>
// // //         </button>

// // //         {/* User Card */}
// // //         <div className="flex items-center justify-between rounded-xl bg-[#f8f6fc] p-3">
// // //           <div className="min-w-0 flex-1">
// // //             <p className="truncate text-xs font-bold text-[#17141f]">
// // //               {user.name || user.email.split("@")[0]}
// // //             </p>
// // //             <p className="truncate text-[10px] text-[#777080]">{user.email}</p>
// // //             <span className="mt-1 inline-block rounded-md bg-white px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider text-[#5420d8] border border-[#e2ddec]">
// // //               {activeRole}
// // //             </span>
// // //           </div>

// // //           <form action="/api/auth/signout" method="POST">
// // //             <button
// // //               type="submit"
// // //               title="Sign Out"
// // //               className="ml-2 flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition"
// // //             >
// // //               <LogOut className="h-3.5 w-3.5" />
// // //             </button>
// // //           </form>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );

// // //   return (
// // //     <>
// // //       {/* Mobile Toggle Button */}
// // //       <div className="lg:hidden fixed top-3 left-3 z-40">
// // //         <button
// // //           type="button"
// // //           onClick={() => setMobileOpen(!mobileOpen)}
// // //           className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2ddec] bg-white text-[#17141f] shadow-md"
// // //         >
// // //           {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
// // //         </button>
// // //       </div>

// // //       {/* Mobile Drawer Overlay */}
// // //       {mobileOpen && (
// // //         <div
// // //           className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
// // //           onClick={() => setMobileOpen(false)}
// // //         >
// // //           <div
// // //             className="fixed inset-y-0 left-0 z-50"
// // //             onClick={(e) => e.stopPropagation()}
// // //           >
// // //             {sidebarContent}
// // //           </div>
// // //         </div>
// // //       )}

// // //       {/* Desktop Sidebar */}
// // //       <aside className="hidden lg:block shrink-0 h-screen sticky top-0">
// // //         {sidebarContent}
// // //       </aside>
// // //     </>
// // //   );
// // // }

// // // // ============================================================
// // // // COMPANY SIDEBAR & ROLE ACCESS - END
// // // // ============================================================




// // "use client";

// // import React, { useEffect, useState } from "react";
// // import Link from "next/link";
// // import { usePathname } from "next/navigation";
// // import { Role } from "@/app/generated/prisma/client";
// // import {
// //   Menu,
// //   X,
// //   LogOut,
// //   Shield,
// //   Palette,
// //   ChevronRight,
// //   ChevronLeft,
// //   ChevronDown,
// //   WashingMachine,
// //   Building2,
// // } from "lucide-react";

// // import { getCompanyNavItems } from "@/lib/auth/company-navigation";
// // import { useCompanyTheme } from "@/components/company-theme/company-theme-provider";
// // import LogOutButton from "@/components/auth/company-logout"

// // interface CompanySidebarProps {
// //   company: {
// //     id: string;
// //     name: string;
// //     code: string;
// //     slug: string;
// //     logo?: string | null;
// //   };
// //   user: {
// //     id: string;
// //     email: string;
// //     name?: string | null;
// //     role: Role;
// //   };
// //   companyUserRole?: Role | null;
// //   isSuperAdminOverride?: boolean;
// // }

// // export function CompanySidebar({
// //   company,
// //   user,
// //   companyUserRole,
// //   isSuperAdminOverride,
// // }: CompanySidebarProps) {
// //   const pathname = usePathname();

// //   const [mobileOpen, setMobileOpen] = useState(false);
// //   const [collapsed, setCollapsed] = useState(false);
// //   const [mounted, setMounted] = useState(false);

// //   const { setIsDrawerOpen, isDrawerOpen } = useCompanyTheme();

// //   const activeRole = companyUserRole || user.role;
// //   const navItems = getCompanyNavItems(activeRole, company.slug);

// //   useEffect(() => {
// //     queueMicrotask(() => {
// //       setMounted(true);
// //     });
// //   }, []);

// //   const getInitials = () => {
// //     const value =
// //       user.name?.trim() ||
// //       user.email?.trim() ||
// //       "U";

// //     const parts = value.split(/\s+/).filter(Boolean);

// //     if (parts.length >= 2) {
// //       return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
// //     }

// //     return value.slice(0, 2).toUpperCase();
// //   };

// //   const initials = getInitials();

// //   const isItemActive = (item: { href: string; key: string }) => {
// //     if (!mounted) return false;

// //     return (
// //       pathname === item.href ||
// //       (item.key !== "dashboard" &&
// //         pathname.startsWith(`${item.href}/`))
// //     );
// //   };

// //   const sidebarContent = (
// //     <div className="flex h-full">

// //       {/* =====================================================
// //           MINI RAIL
// //       ====================================================== */}

// //       <div className="flex w-[48px] shrink-0 flex-col items-center bg-[#2c155a] py-4">

// //         {/* Company logo */}

// //         {/* <div
// //           title={company.name}
// //           className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#6741c8] text-white shadow-[0_7px_18px_rgba(84,32,216,0.18)] transition-all duration-200 hover:scale-105"
// //         >
// //           {company.logo ? (
// //             <img
// //               src={company.logo}
// //               alt={company.name}
// //               className="h-full w-full rounded-[13px] object-cover"
// //             />
// //           ) : (
// //             <WashingMachine
// //               className="h-[19px] w-[19px]"
// //               strokeWidth={1.9}
// //             />
// //           )}
// //         </div> */}

// //         {/* Mini utility */}

// //         <div className="mt-8 flex flex-1 flex-col items-center">

// //           <Link
// //             href={`/company/${company.slug}`}
// //             title={company.name}
// //             className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#817b91] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
// //           >
// //             <Building2
// //               className="h-[18px] w-[18px]"
// //               strokeWidth={1.8}
// //             />
// //           </Link>

// //         </div>

// //         {/* User section */}

// //         <div className="flex w-full flex-col items-center gap-3">

// //           {/* Role */}

// //           <div
// //             title={activeRole}
// //             className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
// //           >
// //             {activeRole}
// //           </div>

// //           {/* Profile */}

// //           <div
// //             title={user.name || user.email || "User"}
// //             className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
// //           >
// //             {initials}
// //           </div>

// //           {/* Logout */}

// //           {/* <form action="/api/auth/logout-button" method="POST">
// //             <button
// //               type="submit"
// //               title="Sign Out"
// //               className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#aaa5b3] transition hover:bg-white hover:text-red-500"
// //             >
// //               <LogOut
// //                 className="h-[17px] w-[17px]"
// //                 strokeWidth={1.8}
// //               />
// //             </button>
// //           </form> */}

// //            <LogOutButton companySlug={company.slug}/>

// //         </div>

// //       </div>

// //       {/* =====================================================
// //           MAIN SIDEBAR
// //       ====================================================== */}

// //       <div
// //         className={`relative flex h-full flex-col border-r border-[#2f1d5d] bg-[#51398e] transition-[width] duration-300 ease-out ${
// //           collapsed ? "w-[76px]" : "w-[236px]"
// //         }`}
// //       >

// //         {/* =================================================
// //             COLLAPSE BUTTON
// //         ================================================== */}

// //         <button
// //           type="button"
// //           onClick={() => setCollapsed((value) => !value)}
// //           aria-label={
// //             collapsed
// //               ? "Expand sidebar"
// //               : "Collapse sidebar"
// //           }
// //           title={
// //             collapsed
// //               ? "Expand sidebar"
// //               : "Collapse sidebar"
// //           }
// //           className="absolute -right-3 top-[72px] z-50 flex h-6 w-6 items-center justify-center rounded-full border border-[#e5e0ef] bg-white text-[#8f82aa] shadow-[0_3px_10px_rgba(35,20,70,0.10)] transition-all duration-200 hover:border-[#d8cdf7] hover:bg-[#f5f1ff] hover:text-[#5420d8]"
// //         >
// //           {collapsed ? (
// //             <ChevronRight className="h-3.5 w-3.5" />
// //           ) : (
// //             <ChevronLeft className="h-3.5 w-3.5" />
// //           )}
// //         </button>

// //         {/* =================================================
// //             COMPANY BRAND
// //         ================================================== */}

// //         <div
// //           className={`flex h-[76px] shrink-0 items-center ${
// //             collapsed
// //               ? "justify-center px-2"
// //               : "px-5"
// //           }`}
// //         >

// //           {collapsed ? (
// //             <div
// //               title={company.name}
// //               className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-[11px] bg-[#f0ebff] text-[#5420d8]"
// //             >
// //               {company.logo ? (
// //                 <img
// //                   src={company.logo}
// //                   alt={company.name}
// //                   className="h-full w-full object-cover"
// //                 />
// //               ) : (
// //                 <span className="text-[11px] font-bold">
// //                   {company.name
// //                     .charAt(0)
// //                     .toUpperCase()}
// //                 </span>
// //               )}
// //             </div>
// //           ) : (
// //             <div className="w-full min-w-0">

// //               <div className="flex items-center gap-3">

// //                 {company.logo ? (
// //                   <img
// //                     src={company.logo}
// //                     alt={company.name}
// //                     className="h-9 w-9 shrink-0 rounded-[10px] object-cover"
// //                   />
// //                 ) : (
// //                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#6741c8] text-white text-xs font-bold">
// //                     {company.name
// //                       .charAt(0)
// //                       .toUpperCase()}
// //                   </div>
// //                 )}

// //                 <div className="min-w-0">

// //                   <h1 className="truncate text-[13px] font-bold tracking-[-0.02em] text-white">
// //                     {company.name}
// //                   </h1>

// //                   <div className="mt-1 flex items-center gap-1.5">

// //                     <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] font-mono font-bold text-[#dcd3ed]">
// //                       {company.code}
// //                     </span>

// //                   </div>

// //                 </div>

// //               </div>

// //               {/* Super admin indicator */}

// //               {isSuperAdminOverride && (
// //                 <div className="mt-3 flex items-center gap-1.5 text-[8px] font-semibold text-[#d8c9f0]">
// //                   <Shield className="h-3 w-3 text-[#c7a9ff]" />
// //                   <span>Super Admin Support</span>
// //                 </div>
// //               )}

// //               <div className="mt-3 flex w-full items-center gap-2">
// //                 <span className="h-px w-1/2 bg-white/60" />
// //                 <span className="flex-1 border-t border-dotted border-white/30" />
// //               </div>

// //             </div>
// //           )}

// //         </div>

// //         {/* =================================================
// //             NAVIGATION
// //         ================================================== */}

// //         <nav
// //           className={`min-h-0 flex-1 overflow-y-auto ${
// //             collapsed
// //               ? "px-3 py-5"
// //               : "px-4 py-5"
// //           }`}
// //         >

// //           {!collapsed && (
// //             <div className="mb-3 px-2">
// //               <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#c4b9da]">
// //                 Workspace
// //               </span>
// //             </div>
// //           )}

// //           <div className="space-y-1.5">

// //             {navItems.map((item: { href: string; key: string; icon: React.ElementType; title: string }) => {

// //               const Icon = item.icon;
// //               const isActive = isItemActive(item);

// //               /*
// //                * Your current company navigation appears
// //                * to be flat. So we preserve that behavior.
// //                */

// //               return (
// //                 <Link
// //                   key={item.key}
// //                   href={item.href}
// //                   onClick={() => setMobileOpen(false)}
// //                   title={
// //                     collapsed
// //                       ? item.title
// //                       : undefined
// //                   }
// //                   className={`group relative flex items-center rounded-[13px] transition-all duration-200 ${
// //                     collapsed
// //                       ? "h-11 justify-center px-2"
// //                       : "gap-3 px-3 py-[9px]"
// //                   } ${
// //                     isActive
// //                       ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
// //                       : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
// //                   }`}
// //                 >

// //                   {/* Active indicator */}

// //                   {isActive && (
// //                     <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
// //                   )}

// //                   {/* Icon */}

// //                   <span
// //                     className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
// //                       isActive
// //                         ? "bg-[#f0ebff]"
// //                         : "bg-transparent group-hover:bg-[#f3efff]"
// //                     }`}
// //                   >
// //                     <Icon
// //                       className={`h-[17px] w-[17px] transition-colors duration-200 ${
// //                         isActive
// //                           ? "text-[#5420d8]"
// //                           : "text-[#d9d7db] group-hover:text-[#5420d8]"
// //                       }`}
// //                       strokeWidth={1.8}
// //                     />
// //                   </span>

// //                   {/* Text */}

// //                   {!collapsed && (
// //                     <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
// //                       {item.title}
// //                     </span>
// //                   )}

// //                   {/* Active arrow */}

// //                   {!collapsed && isActive && (
// //                     <ChevronRight
// //                       className="h-3.5 w-3.5 text-[#5420d8]"
// //                       strokeWidth={2}
// //                     />
// //                   )}

// //                 </Link>
// //               );
// //             })}

// //           </div>

// //         </nav>

// //         {/* =================================================
// //             BOTTOM AREA
// //         ================================================== */}

// //         {!collapsed ? (
// //           <div className="border-t border-white/10 p-4">

// //             {/* Theme button */}

// //             <button
// //               type="button"
// //               onClick={() =>
// //                 setIsDrawerOpen(!isDrawerOpen)
// //               }
// //               className="mb-3 flex w-full items-center gap-2.5 rounded-[12px] bg-white/10 px-3 py-2.5 text-left transition hover:bg-white hover:text-[#5420d8] text-white"
// //             >
// //               <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white/10">
// //                 <Palette className="h-3.5 w-3.5" />
// //               </span>

// //               <span className="text-[10px] font-medium">
// //                 Customize Theme
// //               </span>
// //             </button>

// //             {/* System status */}

// //             <div className="rounded-[15px] bg-[#f1edff] p-3.5">

// //               <div className="flex items-center gap-2.5">

// //                 <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-white text-[#5420d8] shadow-sm">
// //                   <WashingMachine
// //                     className="h-4 w-4"
// //                     strokeWidth={1.8}
// //                   />
// //                 </div>

// //                 <div className="min-w-0">

// //                   <p className="truncate text-[10px] font-bold text-[#30264a]">
// //                     {company.name}
// //                   </p>

// //                   <p className="mt-0.5 truncate text-[8px] text-[#89809b]">
// //                     Workspace online
// //                   </p>

// //                 </div>

// //               </div>

// //               <div className="mt-3 flex items-center gap-1.5">

// //                 <span className="h-1.5 w-1.5 rounded-full bg-[#43c889]" />

// //                 <span className="text-[8px] font-semibold text-[#777083]">
// //                   All services operational
// //                 </span>

// //               </div>

// //             </div>

// //           </div>
// //         ) : (
// //           <div className="flex flex-col items-center gap-4 border-t border-white/10 p-4">

// //             <button
// //               type="button"
// //               onClick={() =>
// //                 setIsDrawerOpen(!isDrawerOpen)
// //               }
// //               title="Customize Theme"
// //               className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#d9d1e8] transition hover:bg-white hover:text-[#5420d8]"
// //             >
// //               <Palette className="h-4 w-4" />
// //             </button>

// //             <span
// //               title="System online"
// //               className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.4)]"
// //             />

// //           </div>
// //         )}

// //       </div>
// //     </div>
// //   );

// //   return (
// //     <>
// //       {/* =====================================================
// //           MOBILE TOGGLE
// //       ====================================================== */}

// //       <div className="lg:hidden fixed top-3 left-3 z-40">

// //         <button
// //           type="button"
// //           onClick={() => setMobileOpen(!mobileOpen)}
// //           className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2ddec] bg-white text-[#17141f] shadow-md"
// //         >
// //           {mobileOpen ? (
// //             <X className="h-5 w-5" />
// //           ) : (
// //             <Menu className="h-5 w-5" />
// //           )}
// //         </button>

// //       </div>

// //       {/* =====================================================
// //           MOBILE DRAWER
// //       ====================================================== */}

// //       {mobileOpen && (
// //         <div
// //           className="lg:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
// //           onClick={() => setMobileOpen(false)}
// //         >
// //           <div
// //             className="fixed inset-y-0 left-0 z-50"
// //             onClick={(e) => e.stopPropagation()}
// //           >
// //             {sidebarContent}
// //           </div>
// //         </div>
// //       )}

// //       {/* =====================================================
// //           DESKTOP
// //       ====================================================== */}

// //       <aside className="hidden lg:block sticky top-0 z-40 h-screen shrink-0">
// //         {sidebarContent}
// //       </aside>
// //     </>
// //   );
// // }




// "use client";

// import React, { useEffect, useState } from "react";
// import Link from "next/link";
// import { usePathname } from "next/navigation";
// import { Role } from "@/app/generated/prisma/client";
// import {
//   Menu,
//   X,
//   Shield,
//   Palette,
//   ChevronRight,
//   ChevronLeft,
//   ChevronDown,
//   WashingMachine,
//   Building2,
// } from "lucide-react";

// import { getCompanyNavItems } from "@/lib/auth/company-navigation";
// import { useCompanyTheme } from "@/components/company-theme/company-theme-provider";
// import LogOutButton from "@/components/auth/company-logout";

// interface CompanySidebarProps {
//   company: {
//     id: string;
//     name: string;
//     code: string;
//     slug: string;
//     logo?: string | null;
//   };

//   user: {
//     id: string;
//     email: string;
//     name?: string | null;
//     role: Role;
//   };

//   companyUserRole?: Role | null;
//   isSuperAdminOverride?: boolean;
// }

// export function CompanySidebar({
//   company,
//   user,
//   companyUserRole,
//   isSuperAdminOverride,
// }: CompanySidebarProps) {
//   const pathname = usePathname();

//   const [mobileOpen, setMobileOpen] = useState(false);
//   const [collapsed, setCollapsed] = useState(false);
//   const [mounted, setMounted] = useState(false);

//   const [expandedItems, setExpandedItems] = useState<string[]>(
//     []
//   );

//   const {
//     setIsDrawerOpen,
//     isDrawerOpen,
//   } = useCompanyTheme();

//   // ============================================================
//   // CURRENT ROLE
//   // ============================================================

//   const activeRole =
//     companyUserRole || user.role;

//   // ============================================================
//   // NAVIGATION
//   // ============================================================

//   const navItems = getCompanyNavItems(
//     activeRole,
//     company.slug
//   );

//   // ============================================================
//   // MOUNT
//   // ============================================================

//   useEffect(() => {
//     queueMicrotask(() => {
//       setMounted(true);
//     });
//   }, []);

//   // ============================================================
//   // USER INITIALS
//   // ============================================================

//   const getInitials = () => {
//     const value =
//       user.name?.trim() ||
//       user.email?.trim() ||
//       "U";

//     const parts = value
//       .split(/\s+/)
//       .filter(Boolean);

//     if (parts.length >= 2) {
//       return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
//     }

//     return value
//       .slice(0, 2)
//       .toUpperCase();
//   };

//   const initials = getInitials();

//   // ============================================================
//   // ACTIVE ITEM
//   // ============================================================

//   const isItemActive = (item: {
//     href: string;
//     key: string;
//   }) => {
//     if (!mounted) return false;

//     return (
//       pathname === item.href ||
//       (item.key !== "dashboard" &&
//         pathname.startsWith(
//           `${item.href}/`
//         ))
//     );
//   };

//   // ============================================================
//   // CHECK CHILD ACTIVE
//   // ============================================================

//   const hasActiveChild = (item: {
//     children?: Array<{
//       href: string;
//       key: string;
//     }>;
//   }) => {
//     if (!mounted) return false;

//     return (
//       item.children?.some((child) => {
//         return (
//           pathname === child.href ||
//           pathname.startsWith(
//             `${child.href}/`
//           )
//         );
//       }) ?? false
//     );
//   };

//   // ============================================================
//   // TOGGLE DROPDOWN
//   // ============================================================

//   const toggleExpanded = (key: string) => {
//     setExpandedItems((current) => {
//       if (current.includes(key)) {
//         return current.filter(
//           (itemKey) => itemKey !== key
//         );
//       }

//       return [...current, key];
//     });
//   };

//   // ============================================================
//   // SIDEBAR CONTENT
//   // ============================================================

//   const sidebarContent = (
//     <div className="flex h-full">

//       {/* =====================================================
//           MINI RAIL
//       ====================================================== */}

//       <div className="flex w-[48px] shrink-0 flex-col items-center bg-[#2c155a] py-4">

//         {/* =================================================
//             MINI COMPANY LINK
//         ================================================== */}

//         <div className="mt-8 flex flex-1 flex-col items-center">

//           <Link
//             href={`/company/${company.slug}`}
//             title={company.name}
//             className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#817b91] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
//           >
//             <Building2
//               className="h-[18px] w-[18px]"
//               strokeWidth={1.8}
//             />
//           </Link>

//         </div>

//         {/* =================================================
//             USER SECTION
//         ================================================== */}

//         <div className="flex w-full flex-col items-center gap-3">

//           {/* Role */}

//           <div
//             title={activeRole}
//             className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
//           >
//             {activeRole}
//           </div>

//           {/* Profile */}

//           <div
//             title={
//               user.name ||
//               user.email ||
//               "User"
//             }
//             className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
//           >
//             {initials}
//           </div>

//           {/* Logout */}

//           <LogOutButton
//             companySlug={company.slug}
//           />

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
//             <ChevronRight className="h-3.5 w-3.5" />
//           ) : (
//             <ChevronLeft className="h-3.5 w-3.5" />
//           )}
//         </button>

//         {/* =================================================
//             COMPANY BRAND
//         ================================================== */}

//         <div
//           className={`flex h-[76px] shrink-0 items-center ${
//             collapsed
//               ? "justify-center px-2"
//               : "px-5"
//           }`}
//         >

//           {collapsed ? (

//             <div
//               title={company.name}
//               className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-[11px] bg-[#f0ebff] text-[#5420d8]"
//             >
//               {company.logo ? (
//                 <img
//                   src={company.logo}
//                   alt={company.name}
//                   className="h-full w-full object-cover"
//                 />
//               ) : (
//                 <span className="text-[11px] font-bold">
//                   {company.name
//                     .charAt(0)
//                     .toUpperCase()}
//                 </span>
//               )}
//             </div>

//           ) : (

//             <div className="w-full min-w-0">

//               <div className="flex items-center gap-3">

//                 {company.logo ? (

//                   <img
//                     src={company.logo}
//                     alt={company.name}
//                     className="h-9 w-9 shrink-0 rounded-[10px] object-cover"
//                   />

//                 ) : (

//                   <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#6741c8] text-xs font-bold text-white">
//                     {company.name
//                       .charAt(0)
//                       .toUpperCase()}
//                   </div>

//                 )}

//                 <div className="min-w-0">

//                   <h1 className="truncate text-[13px] font-bold tracking-[-0.02em] text-white">
//                     {company.name}
//                   </h1>

//                   <div className="mt-1 flex items-center gap-1.5">

//                     <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] font-mono font-bold text-[#dcd3ed]">
//                       {company.code}
//                     </span>

//                   </div>

//                 </div>

//               </div>

//               {/* Super Admin */}

//               {isSuperAdminOverride && (
//                 <div className="mt-3 flex items-center gap-1.5 text-[8px] font-semibold text-[#d8c9f0]">

//                   <Shield
//                     className="h-3 w-3 text-[#c7a9ff]"
//                   />

//                   <span>
//                     Super Admin Support
//                   </span>

//                 </div>
//               )}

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

//           {/* Workspace */}

//           {!collapsed && (
//             <div className="mb-3 px-2">

//               <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#c4b9da]">
//                 Workspace
//               </span>

//             </div>
//           )}

//           {/* =================================================
//               NAV ITEMS
//           ================================================== */}

//           <div className="space-y-1.5">

//             {navItems.map((item) => {

//               const Icon = item.icon;

//               const children =
//                 item.children ?? [];

//               const hasChildren =
//                 children.length > 0;

//               const isActive =
//                 isItemActive(item);

//               const isChildActive =
//                 hasActiveChild(item);

//               const isExpanded =
//                 expandedItems.includes(
//                   item.key
//                 ) || isChildActive;

//               return (
//                 <div key={item.key}>

//                   {/* =================================================
//                       PARENT ITEM
//                   ================================================= */}

//                   {hasChildren ? (

//                     <button
//                       type="button"
//                       onClick={() => {

//                         if (collapsed) {
//                           setCollapsed(false);
//                         }

//                         toggleExpanded(
//                           item.key
//                         );
//                       }}
//                       title={
//                         collapsed
//                           ? item.title
//                           : undefined
//                       }
//                       className={`group relative flex w-full items-center rounded-[13px] transition-all duration-200 ${
//                         collapsed
//                           ? "h-11 justify-center px-2"
//                           : "gap-3 px-3 py-[9px]"
//                       } ${
//                         isActive ||
//                         isChildActive
//                           ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                           : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                       }`}
//                     >

//                       {/* Active indicator */}

//                       {(isActive ||
//                         isChildActive) && (
//                         <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                       )}

//                       {/* Icon */}

//                       <span
//                         className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
//                           isActive ||
//                           isChildActive
//                             ? "bg-[#f0ebff]"
//                             : "bg-transparent group-hover:bg-[#f3efff]"
//                         }`}
//                       >

//                         <Icon
//                           className={`h-[17px] w-[17px] transition-colors duration-200 ${
//                             isActive ||
//                             isChildActive
//                               ? "text-[#5420d8]"
//                               : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                           }`}
//                           strokeWidth={1.8}
//                         />

//                       </span>

//                       {/* Text */}

//                       {!collapsed && (
//                         <span className="min-w-0 flex-1 truncate text-left text-[11px] font-medium">
//                           {item.title}
//                         </span>
//                       )}

//                       {/* Dropdown Arrow */}

//                       {!collapsed && (
//                         <ChevronDown
//                           className={`h-3.5 w-3.5 transition-transform duration-200 ${
//                             isExpanded
//                               ? "rotate-180"
//                               : ""
//                           } ${
//                             isActive ||
//                             isChildActive
//                               ? "text-[#5420d8]"
//                               : "text-[#d9d7db]"
//                           }`}
//                           strokeWidth={2}
//                         />
//                       )}

//                     </button>

//                   ) : (

//                     /* =================================================
//                        NORMAL LINK
//                     ================================================== */

//                     <Link
//                       href={item.href}
//                       onClick={() =>
//                         setMobileOpen(
//                           false
//                         )
//                       }
//                       title={
//                         collapsed
//                           ? item.title
//                           : undefined
//                       }
//                       className={`group relative flex items-center rounded-[13px] transition-all duration-200 ${
//                         collapsed
//                           ? "h-11 justify-center px-2"
//                           : "gap-3 px-3 py-[9px]"
//                       } ${
//                         isActive
//                           ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
//                           : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
//                       }`}
//                     >

//                       {/* Active indicator */}

//                       {isActive && (
//                         <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
//                       )}

//                       {/* Icon */}

//                       <span
//                         className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
//                           isActive
//                             ? "bg-[#f0ebff]"
//                             : "bg-transparent group-hover:bg-[#f3efff]"
//                         }`}
//                       >

//                         <Icon
//                           className={`h-[17px] w-[17px] transition-colors duration-200 ${
//                             isActive
//                               ? "text-[#5420d8]"
//                               : "text-[#d9d7db] group-hover:text-[#5420d8]"
//                           }`}
//                           strokeWidth={1.8}
//                         />

//                       </span>

//                       {/* Text */}

//                       {!collapsed && (
//                         <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
//                           {item.title}
//                         </span>
//                       )}

//                       {/* Active arrow */}

//                       {!collapsed &&
//                         isActive && (
//                           <ChevronRight
//                             className="h-3.5 w-3.5 text-[#5420d8]"
//                             strokeWidth={2}
//                           />
//                         )}

//                     </Link>

//                   )}

//                   {/* =================================================
//                       CHILDREN
//                   ================================================== */}

//                   {hasChildren &&
//                     !collapsed &&
//                     isExpanded && (

//                       <div className="ml-5 mt-1.5 space-y-1 border-l border-white/15 pl-3">

//                         {children.map(
//                           (child) => {

//                             const ChildIcon =
//                               child.icon;

//                             const childActive =
//                               pathname ===
//                                 child.href ||
//                               pathname.startsWith(
//                                 `${child.href}/`
//                               );

//                             return (
//                               <Link
//                                 key={
//                                   child.key
//                                 }
//                                 href={
//                                   child.href
//                                 }
//                                 onClick={() =>
//                                   setMobileOpen(
//                                     false
//                                   )
//                                 }
//                                 className={`group flex items-center gap-2.5 rounded-[10px] px-3 py-2 transition-all ${
//                                   childActive
//                                     ? "bg-white/95 text-[#5420d8]"
//                                     : "text-[#d9d0ea] hover:bg-white/10 hover:text-white"
//                                 }`}
//                               >

//                                 <ChildIcon
//                                   className={`h-3.5 w-3.5 ${
//                                     childActive
//                                       ? "text-[#5420d8]"
//                                       : "text-[#c7bdd9] group-hover:text-white"
//                                   }`}
//                                   strokeWidth={
//                                     1.8
//                                   }
//                                 />

//                                 <span className="text-[10px] font-medium">
//                                   {
//                                     child.title
//                                   }
//                                 </span>

//                               </Link>
//                             );
//                           }
//                         )}

//                       </div>
//                     )}

//                 </div>
//               );
//             })}

//           </div>

//         </nav>

//         {/* =================================================
//             BOTTOM AREA
//         ================================================== */}

//         {!collapsed ? (

//           <div className="border-t border-white/10 p-4">

//             {/* Theme */}

//             <button
//               type="button"
//               onClick={() =>
//                 setIsDrawerOpen(
//                   !isDrawerOpen
//                 )
//               }
//               className="mb-3 flex w-full items-center gap-2.5 rounded-[12px] bg-white/10 px-3 py-2.5 text-left text-white transition hover:bg-white hover:text-[#5420d8]"
//             >

//               <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white/10">

//                 <Palette className="h-3.5 w-3.5" />

//               </span>

//               <span className="text-[10px] font-medium">
//                 Customize Theme
//               </span>

//             </button>

//             {/* System Status */}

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
//                     {company.name}
//                   </p>

//                   <p className="mt-0.5 truncate text-[8px] text-[#89809b]">
//                     Workspace online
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

//           <div className="flex flex-col items-center gap-4 border-t border-white/10 p-4">

//             <button
//               type="button"
//               onClick={() =>
//                 setIsDrawerOpen(
//                   !isDrawerOpen
//                 )
//               }
//               title="Customize Theme"
//               className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#d9d1e8] transition hover:bg-white hover:text-[#5420d8]"
//             >

//               <Palette className="h-4 w-4" />

//             </button>

//             <span
//               title="System online"
//               className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.4)]"
//             />

//           </div>

//         )}

//       </div>

//     </div>
//   );

//   // ============================================================
//   // RETURN
//   // ============================================================

//   return (
//     <>

//       {/* =====================================================
//           MOBILE TOGGLE
//       ====================================================== */}

//       <div className="fixed left-3 top-3 z-40 lg:hidden">

//         <button
//           type="button"
//           onClick={() =>
//             setMobileOpen(
//               !mobileOpen
//             )
//           }
//           className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2ddec] bg-white text-[#17141f] shadow-md"
//         >

//           {mobileOpen ? (
//             <X className="h-5 w-5" />
//           ) : (
//             <Menu className="h-5 w-5" />
//           )}

//         </button>

//       </div>

//       {/* =====================================================
//           MOBILE DRAWER
//       ====================================================== */}

//       {mobileOpen && (

//         <div
//           className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
//           onClick={() =>
//             setMobileOpen(false)
//           }
//         >

//           <div
//             className="fixed inset-y-0 left-0 z-50"
//             onClick={(event) =>
//               event.stopPropagation()
//             }
//           >
//             {sidebarContent}
//           </div>

//         </div>

//       )}

//       {/* =====================================================
//           DESKTOP SIDEBAR
//       ====================================================== */}

//       <aside className="sticky top-0 z-40 hidden h-screen shrink-0 lg:block">
//         {sidebarContent}
//       </aside>

//     </>
//   );
// }





"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Role } from "@/app/generated/prisma/client";
import {
  Menu,
  X,
  Shield,
  Palette,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  WashingMachine,
  Building2,
} from "lucide-react";

import { getCompanyNavItems } from "@/lib/auth/company-navigation";
import { useCompanyTheme } from "@/components/company-theme/company-theme-provider";
import LogOutButton from "@/components/auth/company-logout";

/* ============================================================
   TYPES
============================================================ */

interface CompanyNavChild {
  key: string;
  title: string;
  href: string;
  icon: React.ElementType;
}

interface CompanyNavItem {
  key: string;
  title: string;
  icon: React.ElementType;

  // Optional because dropdown parents may not have their own href
  href?: string;

  children?: CompanyNavChild[];
}

interface CompanySidebarProps {
  company: {
    id: string;
    name: string;
    code: string;
    slug: string;
    logo?: string | null;
  };

  user: {
    id: string;
    email: string;
    name?: string | null;
    role: Role;
  };

  companyUserRole?: Role | null;
  isSuperAdminOverride?: boolean;
}

/* ============================================================
   COMPONENT
============================================================ */

export function CompanySidebar({
  company,
  user,
  companyUserRole,
  isSuperAdminOverride,
}: CompanySidebarProps) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const { setIsDrawerOpen, isDrawerOpen } = useCompanyTheme();

  /* ============================================================
     CURRENT ROLE
  ============================================================ */

  const activeRole = companyUserRole || user.role;

  /* ============================================================
     NAVIGATION
  ============================================================ */

  const navItems = getCompanyNavItems(
    activeRole,
    company.slug
  ) as CompanyNavItem[];

  /* ============================================================
     MOUNT
  ============================================================ */

  useEffect(() => {
    queueMicrotask(() => {
      setMounted(true);
    });
  }, []);

  /* ============================================================
     USER INITIALS
  ============================================================ */

  const getInitials = () => {
    const value =
      user.name?.trim() ||
      user.email?.trim() ||
      "U";

    const parts = value
      .split(/\s+/)
      .filter(Boolean);

    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }

    return value.slice(0, 2).toUpperCase();
  };

  const initials = getInitials();

  /* ============================================================
     ACTIVE ITEM
  ============================================================ */

  const isItemActive = (item: {
    href?: string;
    key: string;
  }) => {
    if (!mounted || !item.href) {
      return false;
    }

    return (
      pathname === item.href ||
      (item.key !== "dashboard" &&
        pathname.startsWith(`${item.href}/`))
    );
  };

  /* ============================================================
     CHECK CHILD ACTIVE
  ============================================================ */

  const hasActiveChild = (item: {
    children?: Array<{
      href: string;
      key: string;
    }>;
  }) => {
    if (!mounted) {
      return false;
    }

    return (
      item.children?.some((child) => {
        return (
          pathname === child.href ||
          pathname.startsWith(`${child.href}/`)
        );
      }) ?? false
    );
  };

  /* ============================================================
     TOGGLE DROPDOWN
  ============================================================ */

  const toggleExpanded = (key: string) => {
    setExpandedItems((current) => {
      if (current.includes(key)) {
        return current.filter(
          (itemKey) => itemKey !== key
        );
      }

      return [...current, key];
    });
  };

  /* ============================================================
     SIDEBAR CONTENT
  ============================================================ */

  const sidebarContent = (
    <div className="flex h-full">

      {/* =====================================================
          MINI RAIL
      ====================================================== */}

      <div className="flex w-[48px] shrink-0 flex-col items-center bg-[#2c155a] py-4">

        {/* =================================================
            MINI COMPANY LINK
        ================================================== */}

        <div className="mt-8 flex flex-1 flex-col items-center">

          <Link
            href={`/company/${company.slug}`}
            title={company.name}
            className="flex h-10 w-10 items-center justify-center rounded-[12px] text-[#817b91] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
          >
            <Building2
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
            />
          </Link>

        </div>

        {/* =================================================
            USER SECTION
        ================================================== */}

        <div className="flex w-full flex-col items-center gap-3">

          {/* Role */}

          <div
            title={String(activeRole)}
            className="max-w-[58px] truncate rounded-full bg-[#f1edff] px-2 py-1 text-center text-[8px] font-bold uppercase tracking-[0.05em] text-[#5420d8]"
          >
            {activeRole}
          </div>

          {/* Profile */}

          <div
            title={
              user.name ||
              user.email ||
              "User"
            }
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#eee7ff] to-[#ddd2ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.12)]"
          >
            {initials}
          </div>

          {/* Logout */}

          <LogOutButton
            companySlug={company.slug}
          />

        </div>

      </div>

      {/* =====================================================
          MAIN SIDEBAR
      ====================================================== */}

      <div
        className={`relative flex h-full flex-col border-r border-[#2f1d5d] bg-[#51398e] transition-[width] duration-300 ease-out ${
          collapsed
            ? "w-[76px]"
            : "w-[236px]"
        }`}
      >

        {/* =================================================
            COLLAPSE BUTTON
        ================================================== */}

        <button
          type="button"
          onClick={() =>
            setCollapsed(
              (value) => !value
            )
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

        {/* =================================================
            COMPANY BRAND
        ================================================== */}

        <div
          className={`flex h-[76px] shrink-0 items-center ${
            collapsed
              ? "justify-center px-2"
              : "px-5"
          }`}
        >

          {collapsed ? (

            <div
              title={company.name}
              className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-[11px] bg-[#f0ebff] text-[#5420d8]"
            >
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-[11px] font-bold">
                  {company.name
                    .charAt(0)
                    .toUpperCase()}
                </span>
              )}
            </div>

          ) : (

            <div className="w-full min-w-0">

              <div className="flex items-center gap-3">

                {company.logo ? (

                  <img
                    src={company.logo}
                    alt={company.name}
                    className="h-9 w-9 shrink-0 rounded-[10px] object-cover"
                  />

                ) : (

                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#6741c8] text-xs font-bold text-white">
                    {company.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                )}

                <div className="min-w-0">

                  <h1 className="truncate text-[13px] font-bold tracking-[-0.02em] text-white">
                    {company.name}
                  </h1>

                  <div className="mt-1 flex items-center gap-1.5">

                    <span className="rounded bg-white/10 px-1.5 py-0.5 text-[8px] font-mono font-bold text-[#dcd3ed]">
                      {company.code}
                    </span>

                  </div>

                </div>

              </div>

              {/* Super Admin */}

              {isSuperAdminOverride && (
                <div className="mt-3 flex items-center gap-1.5 text-[8px] font-semibold text-[#d8c9f0]">

                  <Shield
                    className="h-3 w-3 text-[#c7a9ff]"
                  />

                  <span>
                    Super Admin Support
                  </span>

                </div>
              )}

              <div className="mt-3 flex w-full items-center gap-2">

                <span className="h-px w-1/2 bg-white/60" />

                <span className="flex-1 border-t border-dotted border-white/30" />

              </div>

            </div>

          )}

        </div>

        {/* =================================================
            NAVIGATION
        ================================================== */}

        <nav
          className={`min-h-0 flex-1 overflow-y-auto ${
            collapsed
              ? "px-3 py-5"
              : "px-4 py-5"
          }`}
        >

          {/* Workspace */}

          {!collapsed && (
            <div className="mb-3 px-2">

              <span className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#c4b9da]">
                Workspace
              </span>

            </div>
          )}

          {/* =================================================
              NAV ITEMS
          ================================================== */}

          <div className="space-y-1.5">

            {navItems.map((item) => {

              const Icon = item.icon;

              const children =
                item.children ?? [];

              const hasChildren =
                children.length > 0;

              const isActive =
                isItemActive(item);

              const isChildActive =
                hasActiveChild(item);

              const isExpanded =
                expandedItems.includes(
                  item.key
                ) || isChildActive;

              return (
                <div key={item.key}>

                  {/* =================================================
                      PARENT ITEM WITH CHILDREN
                  ================================================= */}

                  {hasChildren ? (

                    <button
                      type="button"
                      onClick={() => {

                        if (collapsed) {
                          setCollapsed(false);
                        }

                        toggleExpanded(
                          item.key
                        );

                      }}
                      title={
                        collapsed
                          ? item.title
                          : undefined
                      }
                      className={`group relative flex w-full items-center rounded-[13px] transition-all duration-200 ${
                        collapsed
                          ? "h-11 justify-center px-2"
                          : "gap-3 px-3 py-[9px]"
                      } ${
                        isActive ||
                        isChildActive
                          ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
                          : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
                      }`}
                    >

                      {/* Active indicator */}

                      {(isActive ||
                        isChildActive) && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
                      )}

                      {/* Icon */}

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
                          isActive ||
                          isChildActive
                            ? "bg-[#f0ebff]"
                            : "bg-transparent group-hover:bg-[#f3efff]"
                        }`}
                      >

                        <Icon
                          className={`h-[17px] w-[17px] transition-colors duration-200 ${
                            isActive ||
                            isChildActive
                              ? "text-[#5420d8]"
                              : "text-[#d9d7db] group-hover:text-[#5420d8]"
                          }`}
                          strokeWidth={1.8}
                        />

                      </span>

                      {/* Text */}

                      {!collapsed && (
                        <span className="min-w-0 flex-1 truncate text-left text-[11px] font-medium">
                          {item.title}
                        </span>
                      )}

                      {/* Dropdown Arrow */}

                      {!collapsed && (
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            isExpanded
                              ? "rotate-180"
                              : ""
                          } ${
                            isActive ||
                            isChildActive
                              ? "text-[#5420d8]"
                              : "text-[#d9d7db]"
                          }`}
                          strokeWidth={2}
                        />
                      )}

                    </button>

                  ) : item.href ? (

                    /* =================================================
                       NORMAL LINK
                    ================================================== */

                    <Link
                      href={item.href}
                      onClick={() =>
                        setMobileOpen(false)
                      }
                      title={
                        collapsed
                          ? item.title
                          : undefined
                      }
                      className={`group relative flex items-center rounded-[13px] transition-all duration-200 ${
                        collapsed
                          ? "h-11 justify-center px-2"
                          : "gap-3 px-3 py-[9px]"
                      } ${
                        isActive
                          ? "bg-white text-[#5420d8] shadow-[0_4px_16px_rgba(54,30,100,0.055)]"
                          : "text-[#eae3f8] hover:bg-white hover:text-[#5420d8]"
                      }`}
                    >

                      {/* Active indicator */}

                      {isActive && (
                        <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#5420d8]" />
                      )}

                      {/* Icon */}

                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] transition-all duration-200 ${
                          isActive
                            ? "bg-[#f0ebff]"
                            : "bg-transparent group-hover:bg-[#f3efff]"
                        }`}
                      >

                        <Icon
                          className={`h-[17px] w-[17px] transition-colors duration-200 ${
                            isActive
                              ? "text-[#5420d8]"
                              : "text-[#d9d7db] group-hover:text-[#5420d8]"
                          }`}
                          strokeWidth={1.8}
                        />

                      </span>

                      {/* Text */}

                      {!collapsed && (
                        <span className="min-w-0 flex-1 truncate text-[11px] font-medium">
                          {item.title}
                        </span>
                      )}

                      {/* Active arrow */}

                      {!collapsed &&
                        isActive && (
                          <ChevronRight
                            className="h-3.5 w-3.5 text-[#5420d8]"
                            strokeWidth={2}
                          />
                        )}

                    </Link>

                  ) : null}

                  {/* =================================================
                      CHILDREN
                  ================================================== */}

                  {hasChildren &&
                    !collapsed &&
                    isExpanded && (

                      <div className="ml-5 mt-1.5 space-y-1 border-l border-white/15 pl-3">

                        {children.map(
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
                                key={
                                  child.key
                                }
                                href={
                                  child.href
                                }
                                onClick={() =>
                                  setMobileOpen(
                                    false
                                  )
                                }
                                className={`group flex items-center gap-2.5 rounded-[10px] px-3 py-2 transition-all ${
                                  childActive
                                    ? "bg-white/95 text-[#5420d8]"
                                    : "text-[#d9d0ea] hover:bg-white/10 hover:text-white"
                                }`}
                              >

                                <ChildIcon
                                  className={`h-3.5 w-3.5 ${
                                    childActive
                                      ? "text-[#5420d8]"
                                      : "text-[#c7bdd9] group-hover:text-white"
                                  }`}
                                  strokeWidth={
                                    1.8
                                  }
                                />

                                <span className="text-[10px] font-medium">
                                  {
                                    child.title
                                  }
                                </span>

                              </Link>
                            );
                          }
                        )}

                      </div>
                    )}

                </div>
              );
            })}

          </div>

        </nav>

        {/* =================================================
            BOTTOM AREA
        ================================================== */}

        {!collapsed ? (

          <div className="border-t border-white/10 p-4">

            {/* Theme */}

            <button
              type="button"
              onClick={() =>
                setIsDrawerOpen(
                  !isDrawerOpen
                )
              }
              className="mb-3 flex w-full items-center gap-2.5 rounded-[12px] bg-white/10 px-3 py-2.5 text-left text-white transition hover:bg-white hover:text-[#5420d8]"
            >

              <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-white/10">

                <Palette className="h-3.5 w-3.5" />

              </span>

              <span className="text-[10px] font-medium">
                Customize Theme
              </span>

            </button>

            {/* System Status */}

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
                    {company.name}
                  </p>

                  <p className="mt-0.5 truncate text-[8px] text-[#89809b]">
                    Workspace online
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

          <div className="flex flex-col items-center gap-4 border-t border-white/10 p-4">

            <button
              type="button"
              onClick={() =>
                setIsDrawerOpen(
                  !isDrawerOpen
                )
              }
              title="Customize Theme"
              className="flex h-9 w-9 items-center justify-center rounded-[10px] text-[#d9d1e8] transition hover:bg-white hover:text-[#5420d8]"
            >

              <Palette className="h-4 w-4" />

            </button>

            <span
              title="System online"
              className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.4)]"
            />

          </div>

        )}

      </div>

    </div>
  );

  /* ============================================================
     RETURN
  ============================================================ */

  return (
    <>

      {/* =====================================================
          MOBILE TOGGLE
      ====================================================== */}

      <div className="fixed left-3 top-3 z-40 lg:hidden">

        <button
          type="button"
          onClick={() =>
            setMobileOpen(
              !mobileOpen
            )
          }
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#e2ddec] bg-white text-[#17141f] shadow-md"
        >

          {mobileOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}

        </button>

      </div>

      {/* =====================================================
          MOBILE DRAWER
      ====================================================== */}

      {mobileOpen && (

        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() =>
            setMobileOpen(false)
          }
        >

          <div
            className="fixed inset-y-0 left-0 z-50"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            {sidebarContent}
          </div>

        </div>

      )}

      {/* =====================================================
          DESKTOP SIDEBAR
      ====================================================== */}

      <aside className="sticky top-0 z-40 hidden h-screen shrink-0 lg:block">
        {sidebarContent}
      </aside>

    </>
  );
}