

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