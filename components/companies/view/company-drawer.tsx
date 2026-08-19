"use client";

import { useState } from "react";
import {
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Power,
  RotateCcw,
  ShieldCheck,
  Trash2,
  UserPlus,
  UserRound,
  Users,
  X,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import OpenCompanyButton from "@/components/companies/open-company-button";
import {
  resetCompanyAdminPassword,
  updateCompanyAdmin,
  deleteCompanyAdmin,
  toggleCompanyAdminStatus,
} from "@/app/actions/user-actions";
import { Role } from "@/app/generated/prisma/client";

import type { CompanyDetails } from "./company";

import {
  DrawerSection,
  DetailItem,
  SmallInfo,
  SmallStat,
} from "./company-ui";

type Props = {
  selectedCompanyId: string | null;
  selectedCompany: CompanyDetails | null;

  loadingDetails: boolean;
  detailsError: string;

  onClose: () => void;
  onEdit: () => void;
  onStatus: () => void;
  onAddAdmin: () => void;
  onRefreshDetails?: () => void;
};

export default function CompanyDrawer({
  selectedCompanyId,
  selectedCompany,
  loadingDetails,
  detailsError,
  onClose,
  onEdit,
  onStatus,
  onAddAdmin,
  onRefreshDetails,
}: Props) {
  const isOpen = Boolean(selectedCompanyId);

  return (
    <>
      {/* =====================================================
          BACKDROP
      ===================================================== */}

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#191621]/25 backdrop-blur-[4px]"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* =====================================================
          DRAWER
      ===================================================== */}

      <aside
        aria-label="Company details"
        className={`fixed right-0 top-0 z-50 flex h-screen w-full flex-col border-l border-[#ebe7f2] bg-[#fdfcfe] shadow-[-18px_0_55px_rgba(35,20,70,0.10)] transition-transform duration-300 ease-out sm:w-[540px] ${
          isOpen
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >
        {/* ===================================================
            HEADER
        =================================================== */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#ebe7f2] bg-white px-6 py-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-[#f1edff] text-[#5420d8]">
                <Building2
                  className="h-3.5 w-3.5"
                  strokeWidth={1.8}
                />
              </div>

              <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5420d8]">
                Company Details
              </p>
            </div>

            <p className="mt-1.5 pl-9 text-[10px] text-[#918b99]">
              Complete company information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close company details"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ebe7f2] bg-[#faf9fc] text-[#777080] transition-all duration-200 hover:border-[#ddd4f4] hover:bg-[#f1edff] hover:text-[#5420d8]"
          >
            <X
              className="h-[17px] w-[17px]"
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* ===================================================
            CONTENT
        =================================================== */}

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loadingDetails ? (
            <LoadingState />
          ) : detailsError ? (
            <ErrorState message={detailsError} />
          ) : selectedCompany ? (
            <CompanyDrawerContent
              company={selectedCompany}
              onEdit={onEdit}
              onStatus={onStatus}
              onAddAdmin={onAddAdmin}
              onRefreshDetails={onRefreshDetails}
            />
          ) : null}
        </div>
      </aside>
    </>
  );
}

/* =========================================================
   LOADING
========================================================= */

function LoadingState() {
  return (
    <div className="flex h-full min-h-[400px] items-center justify-center">
      <div className="flex flex-col items-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#f1edff]">
          <Loader2
            className="h-5 w-5 animate-spin text-[#5420d8]"
            strokeWidth={1.8}
          />
        </div>

        <p className="mt-4 text-[11px] font-bold text-[#302b38]">
          Loading company
        </p>

        <p className="mt-1 text-[9px] text-[#aaa5b1]">
          Please wait a moment...
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   ERROR
========================================================= */

function ErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="flex h-full min-h-[400px] items-center justify-center px-8 text-center">
      <div className="max-w-[300px]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#fff0f2] text-[#d94b5b]">
          <XCircle
            className="h-5 w-5"
            strokeWidth={1.7}
          />
        </div>

        <h3 className="mt-4 text-[12px] font-bold text-[#27222f]">
          Unable to load company
        </h3>

        <p className="mt-2 text-[10px] leading-5 text-[#918b99]">
          {message}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   DATE
========================================================= */

function formatDate(value: unknown): string {
  if (!value) {
    return "Not available";
  }

  const date =
    value instanceof Date
      ? value
      : new Date(String(value));

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
  }).format(date);
}

/* =========================================================
   SAFE TEXT
========================================================= */

function safeText(
  value: unknown,
  fallback = "Not provided"
): string {
  if (
    value === null ||
    value === undefined
  ) {
    return fallback;
  }

  const text = String(value).trim();

  return text || fallback;
}

/* =========================================================
   ROLE BADGE
========================================================= */

function RoleBadge({
  role,
}: {
  role: string;
}) {
  const normalizedRole =
    role.toUpperCase();

  if (normalizedRole === "SUPERADMIN") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#ddd1ff] bg-[#f3efff] px-2 py-1 text-[8px] font-bold text-[#5420d8]">
        <ShieldCheck
          className="h-3 w-3"
          strokeWidth={1.8}
        />
        SUPERADMIN
      </span>
    );
  }

  if (normalizedRole === "ADMIN") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#d9e6ff] bg-[#f2f6ff] px-2 py-1 text-[8px] font-bold text-[#3767c7]">
        <ShieldCheck
          className="h-3 w-3"
          strokeWidth={1.8}
        />
        ADMIN
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-[#ebe7f2] bg-[#faf9fc] px-2 py-1 text-[8px] font-bold text-[#5b5365]">
      {normalizedRole || "USER"}
    </span>
  );
}

/* =========================================================
   USER STATUS
========================================================= */

function UserStatus({
  active,
}: {
  active: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 text-[8px] font-bold ${
        active
          ? "text-[#319d6d]"
          : "text-[#aaa5b1]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          active
            ? "bg-[#43c889]"
            : "bg-[#aaa5b1]"
        }`}
      />

      {active ? "Active" : "Inactive"}
    </span>
  );
}

/* =========================================================
   DRAWER CONTENT
========================================================= */

function CompanyDrawerContent({
  company,
  onEdit,
  onStatus,
  onAddAdmin,
  onRefreshDetails,
}: {
  company: CompanyDetails;
  onEdit: () => void;
  onStatus: () => void;
  onAddAdmin: () => void;
  onRefreshDetails?: () => void;
}) {
  // ============================================================
  // COMPANY USER ADMIN MANAGEMENT - START
  // Added for company admin update, delete and activate/deactivate
  // ============================================================
  const [editingAdmin, setEditingAdmin] = useState<{
    userId: string;
    name: string;
    email: string;
    role: Role;
  } | null>(null);

  const [deletingAdmin, setDeletingAdmin] = useState<{
    userId: string;
    name: string;
    email: string;
  } | null>(null);

  const [statusAdmin, setStatusAdmin] = useState<{
    userId: string;
    name: string;
    email: string;
    isActive: boolean;
  } | null>(null);

  const [actionMessage, setActionMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  // ============================================================
  // COMPANY USER ADMIN MANAGEMENT - END
  // ============================================================

  const companyName = safeText(
    company.name,
    "Unnamed Company"
  );

  const companyCode = safeText(
    company.code,
    "No code"
  );

  const companyType = safeText(
    company.type?.name,
    "Not specified"
  );

  const email = safeText(
    company.email
  );

  const phone = safeText(
    company.phone
  );

  const address = safeText(
    company.address
  );

  const city = safeText(
    company.city
  );

  const country = safeText(
    company.country
  );

  const users = Array.isArray(
    company.users
  )
    ? company.users
    : [];

  /*
   * IMPORTANT:
   * _count is optional in your TypeScript type,
   * therefore always use the fallback.
   */

  const userCount =
    typeof company._count?.users ===
    "number"
      ? company._count.users
      : users.length;

  const createdDate = formatDate(
    company.createdAt
  );

  /*
   * Find admins for the small admin summary.
   */

  const admins = users.filter(
    (companyUser) => {
      const role =
        companyUser.role?.toUpperCase();

      return (
        role === "ADMIN" ||
        role === "SUPERADMIN"
      );
    }
  );

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedEmailId, setCopiedEmailId] = useState<string | null>(null);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [tempPasswordResult, setTempPasswordResult] = useState<{
    email: string;
    temporaryPassword: string;
  } | null>(null);
  const [showTempPassword, setShowTempPassword] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);
  const [resetError, setResetError] = useState("");

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  const companyLoginUrl = company.slug
    ? `${baseUrl}/c/${company.slug}/login`
    : `${baseUrl}/c/${company.id}/login`;

  const copyLoginUrl = async () => {
    try {
      await navigator.clipboard.writeText(companyLoginUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const handleResetAdminPassword = async (userId: string) => {
    setResettingPassword(true);
    setResetError("");
    setTempPasswordResult(null);

    try {
      const res = await resetCompanyAdminPassword({
        userId,
        companyId: company.id,
      });

      if (!res.success || !res.temporaryPassword) {
        throw new Error("Failed to reset administrator password.");
      }

      setTempPasswordResult({
        email: res.userEmail || "Admin",
        temporaryPassword: res.temporaryPassword,
      });
      setShowTempPassword(true);
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Failed to reset admin password."
      );
    } finally {
      setResettingPassword(false);
    }
  };

  const copyTempPassword = async () => {
    if (!tempPasswordResult?.temporaryPassword) return;
    try {
      await navigator.clipboard.writeText(tempPasswordResult.temporaryPassword);
      setCopiedPassword(true);
      setTimeout(() => setCopiedPassword(false), 2000);
    } catch {
      setCopiedPassword(false);
    }
  };

  return (
    <div className="pb-10">

      {/* ===================================================
          IDENTITY CARD
      =================================================== */}

      <div className="border-b border-[#ebe7f2] bg-white px-6 py-6">
        <div className="flex items-start gap-4">

          {/* Logo */}

          {company.logo ? (
            <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-[#ebe7f2] bg-[#faf9fc] shadow-[0_4px_16px_rgba(35,20,70,0.04)]">
              <img
                src={company.logo}
                alt={companyName}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-[68px] w-[68px] shrink-0 items-center justify-center rounded-[18px] bg-[#f1edff] text-[#5420d8] shadow-[0_4px_16px_rgba(84,32,216,0.08)]">
              <Building2
                className="h-7 w-7"
                strokeWidth={1.5}
              />
            </div>
          )}

          {/* Name */}

          <div className="min-w-0 flex-1">

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-[20px] font-bold tracking-[-0.04em] text-[#191621]">
                {companyName}
              </h2>

              {company.isActive ? (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#eafaf2] px-2.5 py-1 text-[8px] font-bold text-[#319d6d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#43c889]" />
                  Active
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#f1eff4] px-2.5 py-1 text-[8px] font-bold text-[#918b99]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#aaa5b1]" />
                  Inactive
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px]">
              <span className="rounded-md bg-[#f7f4ff] px-2 py-1 font-bold text-[#5420d8]">
                {companyCode}
              </span>

              <span className="text-[#d1cbd8]">
                •
              </span>

              <span className="font-medium text-[#777080]">
                {companyType}
              </span>
            </div>

            {company.slug && (
              <div className="mt-2 flex items-center gap-1.5 text-[9px] text-[#aaa5b1]">
                <Globe2
                  className="h-3 w-3"
                  strokeWidth={1.7}
                />

                {company.slug}
              </div>
            )}
          </div>
        </div>

        {/* =================================================
            ACTIONS
        ================================================= */}

        <div className="mt-6 grid grid-cols-4 gap-2.5">

          <button
            type="button"
            onClick={onEdit}
            className="group flex h-10 items-center justify-center gap-2 rounded-full bg-[#5420d8] text-[10px] font-bold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5]"
          >
            <Pencil
              className="h-3.5 w-3.5 transition-transform group-hover:rotate-[-6deg]"
              strokeWidth={1.8}
            />
            Edit
          </button>

          <button
            type="button"
            onClick={onStatus}
            className={`flex h-10 items-center justify-center gap-2 rounded-full text-[10px] font-bold transition-all duration-200 ${
              company.isActive
                ? "border border-[#f0d2d7] bg-[#fff5f6] text-[#d94b5b] hover:-translate-y-0.5 hover:bg-[#ffedf0]"
                : "border border-[#ccebdc] bg-[#effbf5] text-[#319d6d] hover:-translate-y-0.5 hover:bg-[#e5f8ef]"
            }`}
          >
            <Power
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
            />

            {company.isActive
              ? "Deactivate"
              : "Activate"}
          </button>

          <button
            type="button"
            onClick={onAddAdmin}
            disabled={!company.isActive}
            className="group flex h-10 items-center justify-center gap-2 rounded-full bg-[#191621] text-[10px] font-bold text-white shadow-[0_8px_24px_rgba(25,22,33,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#302b38] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <UserPlus
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
            />
            Add Admin
          </button>

          <OpenCompanyButton
  companyId={company.id}
/>

        </div>

        {!company.isActive && (
          <div className="mt-3 rounded-[12px] border border-[#f0d2d7] bg-[#fff7f8] px-3 py-2.5 text-[9px] leading-4 text-[#a94a57]">
            This company is inactive. Activate it before creating a new administrator.
          </div>
        )}
      </div>

      {/* ===================================================
          QUICK SUMMARY
      =================================================== */}

      <div className="border-b border-[#ebe7f2] bg-[#faf9fc] px-6 py-4">
        <div className="grid grid-cols-3 gap-2.5">

          <QuickMetric
            label="Users"
            value={userCount}
            icon={
              <Users
                className="h-3.5 w-3.5"
                strokeWidth={1.7}
              />
            }
          />

          <QuickMetric
            label="Admins"
            value={admins.length}
            icon={
              <ShieldCheck
                className="h-3.5 w-3.5"
                strokeWidth={1.7}
              />
            }
          />

          <QuickMetric
            label="Status"
            value={
              company.isActive
                ? "Active"
                : "Off"
            }
            icon={
              <CheckCircle2
                className="h-3.5 w-3.5"
                strokeWidth={1.7}
              />
            }
          />

        </div>
      </div>

      {/* ===================================================
          CONTACT
      =================================================== */}

      <DrawerSection
        title="Contact Information"
        description="Company contact details"
      >
        <div className="space-y-4">

          <DetailItem
            icon={
              <Mail
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Email"
            value={email}
          />

          <DetailItem
            icon={
              <Phone
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Phone"
            value={phone}
          />

          <DetailItem
            icon={
              <MapPin
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Address"
            value={address}
          />

          <DetailItem
            icon={
              <MapPin
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="City"
            value={city}
          />

          <DetailItem
            icon={
              <Globe2
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Country"
            value={country}
          />

        </div>
      </DrawerSection>

      {/* ===================================================
          COMPANY INFORMATION
      =================================================== */}

      <DrawerSection
        title="Company Information"
        description="Business and platform information"
      >
        <div className="grid grid-cols-2 gap-3">

          <SmallInfo
            label="Company Code"
            value={companyCode}
          />

          <SmallInfo
            label="Business Type"
            value={companyType}
          />

          <SmallInfo
            label="Status"
            value={
              company.isActive
                ? "Active"
                : "Inactive"
            }
          />

          <SmallInfo
            label="Created"
            value={createdDate}
          />

          <SmallInfo
            label="Company Slug"
            value={company.slug || "Not provided"}
          />

        </div>
      </DrawerSection>

      {/* ===================================================
          COMPANY LOGIN URL
      =================================================== */}

      <DrawerSection
        title="Company Login URL"
        description="Public login route for company administrators"
      >
        <div className="rounded-[16px] border border-[#ebe7f2] bg-[#fcfbfd] p-4 shadow-sm">
          <div className="flex items-center gap-2">
            <Globe2 className="h-4 w-4 shrink-0 text-[#5420d8]" />
            <span className="select-all truncate font-mono text-[11px] text-[#302b38]">
              {companyLoginUrl}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={copyLoginUrl}
              className="flex items-center gap-1.5 rounded-full border border-[#e2ddec] bg-white px-3.5 py-1.5 text-[9px] font-bold text-[#5420d8] shadow-sm transition hover:bg-[#f1edff]"
            >
              {copiedUrl ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              {copiedUrl ? "Copied!" : "Copy URL"}
            </button>

            <a
              href={`/c/${company.slug || company.id}/login`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-full bg-[#5420d8] px-3.5 py-1.5 text-[9px] font-bold text-white shadow-sm transition hover:bg-[#4216b5]"
            >
              <ExternalLink className="h-3 w-3" />
              Open Login
            </a>
          </div>
        </div>
      </DrawerSection>

      {/* ===================================================
          ADMIN & PASSWORD STATUS
      =================================================== */}

      <DrawerSection
        title="Admin & Password Status"
        description="Administrator account status and password security"
      >
        {resetError && (
          <div className="mb-3 rounded-[12px] border border-red-200 bg-red-50 px-3 py-2 text-[9px] font-medium text-red-700">
            {resetError}
          </div>
        )}

        {admins.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#e2ddec] bg-white p-4 text-center">
            <p className="text-[10px] text-[#777080]">No administrator assigned yet.</p>
            <button
              type="button"
              onClick={onAddAdmin}
              className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#191621] px-3.5 py-1.5 text-[9px] font-bold text-white transition hover:bg-[#302b38]"
            >
              <UserPlus className="h-3 w-3" />
              Assign Admin
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {admins.map((admin) => {
              const mustChange = admin.user?.mustChangePassword;
              return (
                <div
                  key={admin.id}
                  className="rounded-[16px] border border-[#ebe7f2] bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold text-[#17141f]">
                        {admin.user?.name || "Admin User"}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-[10px] text-[#777080]">
                        <span>{admin.user?.email || "No email"}</span>
                        {admin.user?.email && (
                          <button
                            type="button"
                            onClick={() => {
                              if (admin.user?.email) {
                                navigator.clipboard.writeText(admin.user.email);
                                setCopiedEmailId(admin.id);
                                setTimeout(() => setCopiedEmailId(null), 2000);
                              }
                            }}
                            className="inline-flex items-center gap-0.5 rounded border border-[#e2ddec] bg-white px-1.5 py-0.5 text-[8px] font-bold text-[#5420d8] hover:bg-[#f1edff] transition"
                          >
                            {copiedEmailId === admin.id ? (
                              <Check className="h-2.5 w-2.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-2.5 w-2.5" />
                            )}
                            {copiedEmailId === admin.id ? "Copied" : "Copy"}
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      {mustChange ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[8px] font-bold text-amber-700">
                          <KeyRound className="h-3 w-3" />
                          Temporary password not changed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[8px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          ✓ Temporary password changed
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#f1edff] pt-2.5">
                    <p className="text-[9px] text-[#918b99]">
                      {mustChange
                        ? "Initial temporary password assigned"
                        : "Admin password updated"}
                    </p>

                    <button
                      type="button"
                      onClick={() => handleResetAdminPassword(admin.user?.id || admin.userId || admin.id)}
                      disabled={resettingPassword}
                      className="inline-flex items-center gap-1 rounded-full border border-purple-200 bg-purple-50 px-3 py-1 text-[9px] font-bold text-[#5420d8] transition hover:bg-purple-100 disabled:opacity-50"
                    >
                      {resettingPassword ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3 w-3" />
                      )}
                      Reset Password
                    </button>
                  </div>
                </div>
              );
            })}

            {/* REVEAL TEMPORARY PASSWORD BLOCK */}
            {tempPasswordResult && (
              <div className="rounded-[16px] border border-purple-200 bg-purple-50/80 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-[#5420d8]">
                    Generated Temporary Password
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowTempPassword(!showTempPassword)}
                    className="flex items-center gap-1 text-[9px] font-bold text-[#5420d8]"
                  >
                    {showTempPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    {showTempPassword ? "Hide" : "Show"}
                  </button>
                </div>

                <div className="mt-2 flex items-center justify-between rounded-xl border border-purple-100 bg-white px-3 py-2 shadow-xs">
                  <span className="font-mono text-xs font-bold tracking-wider text-[#191621]">
                    {showTempPassword
                      ? tempPasswordResult.temporaryPassword
                      : "••••••••••••••••"}
                  </span>
                  <button
                    type="button"
                    onClick={copyTempPassword}
                    className="flex items-center gap-1 rounded-lg bg-purple-100 px-2.5 py-1 text-[9px] font-bold text-[#5420d8] transition hover:bg-purple-200"
                  >
                    {copiedPassword ? (
                      <Check className="h-3 w-3 text-emerald-600" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiedPassword ? "Copied" : "Copy"}
                  </button>
                </div>

                <p className="mt-2 text-[9px] text-purple-700">
                  Provide this password to <span className="font-semibold">{tempPasswordResult.email}</span>. They will be forced to change it upon initial login.
                </p>
              </div>
            )}
          </div>
        )}
      </DrawerSection>

      {/* ===================================================
          USERS
      =================================================== */}

      <DrawerSection
        title="Company Users"
        description={`${userCount} assigned ${
          userCount === 1
            ? "user"
            : "users"
        }`}
        right={
          <div className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[#f1edff] px-2 text-[9px] font-bold text-[#5420d8]">
            {userCount}
          </div>
        }
      >
        {/* ============================================================
            COMPANY USER ADMIN MANAGEMENT - START
            Added for company admin update, delete and activate/deactivate
            ============================================================ */}
        {actionMessage && (
          <div
            className={`mb-3.5 rounded-xl border px-3.5 py-2 text-[10px] font-bold ${
              actionMessage.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {actionMessage.text}
          </div>
        )}
        {/* ============================================================
            COMPANY USER ADMIN MANAGEMENT - END
            ============================================================ */}

        {users.length === 0 ? (
          <EmptyUsers onAddAdmin={onAddAdmin} />
        ) : (
          <div className="space-y-2.5">

            {users.map(
              (companyUser) => {

                const userName =
                  safeText(
                    companyUser.user?.name,
                    "Unnamed User"
                  );

                const userEmail =
                  safeText(
                    companyUser.user?.email,
                    "No email"
                  );

                const role =
                  companyUser.role ||
                  "USER";

                return (
                  <div
                    key={companyUser.id}
                    className="group rounded-[16px] border border-[#ebe7f2] bg-white p-3.5 shadow-[0_3px_14px_rgba(35,20,70,0.035)] transition-all duration-200 hover:border-[#ddd4f4] hover:shadow-[0_8px_25px_rgba(35,20,70,0.06)]"
                  >

                    <div className="flex items-center gap-3">

                      {/* Avatar */}

                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] ${
                          role.toUpperCase() ===
                          "SUPERADMIN"
                            ? "bg-[#f1edff] text-[#5420d8]"
                            : role.toUpperCase() ===
                              "ADMIN"
                            ? "bg-[#eff4ff] text-[#3767c7]"
                            : "bg-[#f5f3f7] text-[#777080]"
                        }`}
                      >
                        {role.toUpperCase() ===
                        "SUPERADMIN" ? (
                          <ShieldCheck
                            className="h-4.5 w-4.5"
                            strokeWidth={1.7}
                          />
                        ) : (
                          <UserRound
                            className="h-4.5 w-4.5"
                            strokeWidth={1.7}
                          />
                        )}
                      </div>

                      {/* User info */}

                      <div className="min-w-0 flex-1">

                        <div className="flex items-center gap-2">
                          <p className="truncate text-[10px] font-bold text-[#302b38]">
                            {userName}
                          </p>

                          {role.toUpperCase() ===
                            "SUPERADMIN" && (
                            <span className="hidden shrink-0 text-[8px] font-medium text-[#aaa5b1] sm:inline">
                              Platform
                            </span>
                          )}
                        </div>

                        <p className="mt-1 flex items-center gap-1 truncate text-[9px] text-[#777080]">
                          <Mail
                            className="h-3 w-3 shrink-0"
                            strokeWidth={1.7}
                          />

                          <span className="truncate">
                            {userEmail}
                          </span>
                        </p>

                      </div>

                      {/* Role/status & Action Icons */}

                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        <RoleBadge role={role} />

                        <UserStatus
                          active={
                            companyUser.isActive
                          }
                        />

                        {/* ============================================================
                            COMPANY USER ADMIN MANAGEMENT - START
                            Added for company admin update, delete and activate/deactivate
                            ============================================================ */}
                        <div className="mt-1 flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Edit Admin"
                            aria-label="Edit Admin"
                            onClick={() => {
                              const targetUserId = companyUser.user?.id || companyUser.userId || "";
                              setEditingAdmin({
                                userId: targetUserId,
                                name: companyUser.user?.name || "",
                                email: companyUser.user?.email || "",
                                role: (companyUser.role as Role) || Role.ADMIN,
                              });
                            }}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#e2ddec] bg-white text-gray-500 transition hover:border-[#5420d8] hover:bg-[#f1edff] hover:text-[#5420d8]"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            title="Delete Admin"
                            aria-label="Delete Admin"
                            onClick={() => {
                              const targetUserId = companyUser.user?.id || companyUser.userId || "";
                              setDeletingAdmin({
                                userId: targetUserId,
                                name: companyUser.user?.name || "Admin User",
                                email: companyUser.user?.email || "",
                              });
                            }}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-[#f0d2d7] bg-white text-gray-500 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            title={companyUser.isActive ? "Deactivate Admin" : "Activate Admin"}
                            aria-label={companyUser.isActive ? "Deactivate Admin" : "Activate Admin"}
                            onClick={() => {
                              const targetUserId = companyUser.user?.id || companyUser.userId || "";
                              setStatusAdmin({
                                userId: targetUserId,
                                name: companyUser.user?.name || "Admin User",
                                email: companyUser.user?.email || "",
                                isActive: companyUser.isActive,
                              });
                            }}
                            className={`flex h-6 w-6 items-center justify-center rounded-md border transition ${
                              companyUser.isActive
                                ? "border-[#f0d2d7] bg-white text-gray-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                                : "border-emerald-200 bg-white text-gray-500 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
                            }`}
                          >
                            <Power className="h-3 w-3" />
                          </button>
                        </div>
                        {/* ============================================================
                            COMPANY USER ADMIN MANAGEMENT - END
                            ============================================================ */}
                      </div>

                    </div>

                    {/* User metadata */}

                    <div className="mt-3 flex items-center gap-1.5 border-t border-[#f1edf4] pt-2.5 text-[8px] text-[#aaa5b1]">
                      <CalendarDays
                        className="h-3 w-3"
                        strokeWidth={1.6}
                      />

                      Assigned{" "}
                      {formatDate(
                        companyUser.createdAt
                      )}
                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </DrawerSection>

      {/* ===================================================
          OVERVIEW
      =================================================== */}

      <DrawerSection
        title="Overview"
        description="Current company statistics"
      >
        <div className="grid grid-cols-2 gap-3">

          <SmallStat
            icon={
              <Users
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Users"
            value={userCount}
          />

          <SmallStat
            icon={
              <ShieldCheck
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Admins"
            value={admins.length}
          />

          <SmallStat
            icon={
              <CheckCircle2
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Company"
            value={
              company.isActive
                ? "Active"
                : "Inactive"
            }
          />

          <SmallStat
            icon={
              <CalendarDays
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Created"
            value={createdDate}
          />

        </div>
      </DrawerSection>

      {/* ============================================================
          COMPANY USER ADMIN MANAGEMENT - START
          Added for company admin update, delete and activate/deactivate
          ============================================================ */}
      {editingAdmin && (
        <EditAdminModal
          companyId={company.id}
          admin={editingAdmin}
          onClose={() => setEditingAdmin(null)}
          onSuccess={(msg) => {
            setActionMessage({ type: "success", text: msg });
            setTimeout(() => setActionMessage(null), 4000);
            onRefreshDetails?.();
          }}
        />
      )}

      {deletingAdmin && (
        <DeleteAdminModal
          companyId={company.id}
          admin={deletingAdmin}
          onClose={() => setDeletingAdmin(null)}
          onSuccess={(msg) => {
            setActionMessage({ type: "success", text: msg });
            setTimeout(() => setActionMessage(null), 4000);
            onRefreshDetails?.();
          }}
        />
      )}

      {statusAdmin && (
        <StatusAdminModal
          companyId={company.id}
          admin={statusAdmin}
          onClose={() => setStatusAdmin(null)}
          onSuccess={(msg) => {
            setActionMessage({ type: "success", text: msg });
            setTimeout(() => setActionMessage(null), 4000);
            onRefreshDetails?.();
          }}
        />
      )}
      {/* ============================================================
          COMPANY USER ADMIN MANAGEMENT - END
          ============================================================ */}

    </div>
  );
}

/* =========================================================
   QUICK METRIC
========================================================= */

function QuickMetric({
  label,
  value,
  icon,
}: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-[13px] border border-[#ebe7f2] bg-white px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[#918b99]">
        {icon}

        <span className="text-[8px] font-semibold">
          {label}
        </span>
      </div>

      <p className="mt-1 text-[13px] font-bold text-[#302b38]">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   EMPTY USERS
========================================================= */

function EmptyUsers({
  onAddAdmin,
}: {
  onAddAdmin: () => void;
}) {
  return (
    <div className="rounded-[17px] border border-dashed border-[#ded8e7] bg-[#fcfbfd] px-5 py-8 text-center">

      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[15px] bg-[#f1edff] text-[#5420d8]">
        <Users
          className="h-5 w-5"
          strokeWidth={1.6}
        />
      </div>

      <p className="mt-4 text-[10px] font-bold text-[#5b5365]">
        No users assigned
      </p>

      <p className="mx-auto mt-1 max-w-[230px] text-[9px] leading-4 text-[#aaa5b1]">
        Create the first administrator to give this company access to the platform.
      </p>

      <button
        type="button"
        onClick={onAddAdmin}
        className="mt-4 inline-flex h-9 items-center gap-2 rounded-full bg-[#191621] px-4 text-[9px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#302b38]"
      >
        <UserPlus
          className="h-3.5 w-3.5"
          strokeWidth={1.8}
        />

        Add Administrator
      </button>

    </div>
  );
}

// ============================================================
// COMPANY USER ADMIN MANAGEMENT - START
// Added for company admin update, delete and activate/deactivate
// ============================================================

function EditAdminModal({
  companyId,
  admin,
  onClose,
  onSuccess,
}: {
  companyId: string;
  admin: { userId: string; name: string; email: string; role: Role };
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [name, setName] = useState(admin.name);
  const [email, setEmail] = useState(admin.email);
  const [role, setRole] = useState<Role>(admin.role);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await updateCompanyAdmin({
        companyId,
        userId: admin.userId,
        name,
        email,
        role: role as any,
      });

      if (res.success) {
        onSuccess("Admin updated successfully.");
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update admin. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Edit Company Admin</h3>
              <p className="text-[10px] text-gray-500">Update admin profile and role permissions</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[10px] font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs text-[#17141f] shadow-xs focus:border-[#5420d8] focus:outline-hidden"
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs text-[#17141f] shadow-xs focus:border-[#5420d8] focus:outline-hidden"
              placeholder="admin@company.com"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs text-[#17141f] shadow-xs focus:border-[#5420d8] focus:outline-hidden"
            >
              <option value="ADMIN">ADMIN</option>
              <option value="MANAGER">MANAGER</option>
              <option value="STAFF">STAFF</option>
              <option value="INVENTORY">INVENTORY</option>
              <option value="CASHIER">CASHIER</option>
              <option value="REP">REP</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#f1edff]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteAdminModal({
  companyId,
  admin,
  onClose,
  onSuccess,
}: {
  companyId: string;
  admin: { userId: string; name: string; email: string };
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await deleteCompanyAdmin({
        companyId,
        userId: admin.userId,
      });

      if (res.success) {
        onSuccess("Admin deleted successfully.");
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete admin. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Delete Company Admin?</h3>
              <p className="text-[10px] text-gray-500">Remove administrator membership</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          error.includes("at least one active administrator") ? (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                Cannot Complete Action
              </div>
              <p className="mt-2 text-xs text-amber-700 leading-relaxed">
                This company must have at least one active administrator.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[10px] font-medium text-red-700">
              {error}
            </div>
          )
        ) : (
          <p className="mt-4 text-xs text-gray-600 leading-relaxed">
            Are you sure you want to delete <span className="font-bold text-[#17141f]">{admin.name}</span> ({admin.email})? This action cannot be undone.
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-4 border-t border-[#f1edff]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            {error?.includes("at least one active administrator") ? "Close" : "Cancel"}
          </button>
          {!error?.includes("at least one active administrator") && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading ? "Deleting..." : "Delete Admin"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function StatusAdminModal({
  companyId,
  admin,
  onClose,
  onSuccess,
}: {
  companyId: string;
  admin: { userId: string; name: string; email: string; isActive: boolean };
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const targetActive = !admin.isActive;

  const handleToggle = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await toggleCompanyAdminStatus({
        companyId,
        userId: admin.userId,
        isActive: targetActive,
      });

      if (res.success) {
        onSuccess(
          targetActive ? "Admin activated successfully." : "Admin deactivated successfully."
        );
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to change admin status. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${
              targetActive ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
            }`}>
              <Power className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">
                {targetActive ? "Activate" : "Deactivate"} Company Admin?
              </h3>
              <p className="text-[10px] text-gray-500">Toggle administrator active status</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-full text-gray-400 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          error.includes("at least one active administrator") ? (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
                Cannot Complete Action
              </div>
              <p className="mt-2 text-xs text-amber-700 leading-relaxed">
                This company must have at least one active administrator.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-[10px] font-medium text-red-700">
              {error}
            </div>
          )
        ) : (
          <p className="mt-4 text-xs text-gray-600 leading-relaxed">
            {targetActive
              ? `${admin.name} will be allowed to access this company again.`
              : `${admin.name} will no longer be able to access this company.`}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-4 border-t border-[#f1edff]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            {error?.includes("at least one active administrator") ? "Close" : "Cancel"}
          </button>
          {!error?.includes("at least one active administrator") && (
            <button
              type="button"
              onClick={handleToggle}
              disabled={loading}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-50 ${
                targetActive ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
              }`}
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading
                ? targetActive
                  ? "Activating..."
                  : "Deactivating..."
                : targetActive
                ? "Activate"
                : "Deactivate"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY USER ADMIN MANAGEMENT - END
// ============================================================