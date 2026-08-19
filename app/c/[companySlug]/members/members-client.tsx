"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  Pencil,
  Plus,
  Power,
  ShieldCheck,
  Trash2,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { SalesRepRegistrationDialog } from "./components/sales-rep/sales-rep-dialog";

{/* ============================================================
    COMPANY USER MANAGEMENT FIX - START
    Restore/fix company user management functionality
    ============================================================ */}

type Member = {
  id: string;
  userId: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;

  user: {
    id: string;
    email: string;
    name: string | null;
    role: string;
    isActive: boolean;
    mustChangePassword: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
};

type Props = {
  companySlug: string;
  companyName: string;
  members: Member[];
  currentPage: number;
  totalPages: number;
  totalMembers: number;
  pageSize: number;
  availableRoles: string[];
  initialStats?: {
    totalMembers?: number;
    totalReps?: number;
    activeMembers?: number;
    activeReps?: number;
    inactiveMembers?: number;
    inactiveReps?: number;
    totalCustomers: number;
  };
  initialSearch?: string;
  initialRole?: string;
  initialStatus?: string;
};

import { MemberStats } from "./components/member-stats";
import { MemberFilters } from "./components/member-filters";
import { MemberViewDrawer } from "./components/member-view-drawer";

export default function MembersClient({
  companySlug,
  companyName,
  members,
  currentPage,
  totalPages,
  totalMembers,
  pageSize,
  availableRoles,
  initialStats = { totalMembers: 0, activeMembers: 0, inactiveMembers: 0, totalCustomers: 0 },
  initialSearch = "",
  initialRole = "ALL",
  initialStatus = "ALL",
}: Props) {
  const router = useRouter();

  // Modals & Drawer state
  const [addOpen, setAddOpen] = useState(false);
  const [viewMemberId, setViewMemberId] = useState<string | null>(null);
  const [editingMember, setEditingMember] = useState<any | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [statusMember, setStatusMember] = useState<Member | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState(initialSearch);
  const [roleFilter, setRoleFilter] = useState(initialRole);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  // Add/Edit Member state
  const [addRole, setAddRole] = useState(availableRoles[0] || "ADMIN");
  const [addLoading, setAddLoading] = useState(false);
  const [createdTempPassword, setCreatedTempPassword] = useState<{
    name: string;
    email: string;
    tempPass: string;
  } | null>(null);
  const [copiedPass, setCopiedPass] = useState(false);

  // Local State for Instant UI Refresh without F5
  const [memberList, setMemberList] = useState<Member[]>(members);
  const [statsData, setStatsData] = useState(initialStats);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    setMemberList(members);
  }, [members]);

  useEffect(() => {
    setStatsData(initialStats);
  }, [initialStats]);

  // Auto-dismiss Toast Notifications
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  // Handle Search & Filter Url Updates (Always Resets to Page 1)
  const handleFilter = (newSearch: string, newRole: string, newStatus: string) => {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newRole !== "ALL") params.set("role", newRole);
    if (newStatus !== "ALL") params.set("status", newStatus);
    params.set("page", "1");
    router.push(`/c/${companySlug}/members?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
    router.push(`/c/${companySlug}/members?page=1`);
  };

  useEffect(() => {
    if (!addRole && availableRoles.length > 0) {
      setAddRole(availableRoles[0]);
    }
  }, [availableRoles, addRole]);

  function generateRandomPassword() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  }

  function handleOpenAdd() {
    setAddRole(availableRoles[0] || "ADMIN");
    setError("");
    setSuccess("");
    setAddOpen(true);
  }

  async function handleCreateSalesRepSubmit(input: any) {
    setAddLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/company/${companySlug}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Failed to create member.");
      }

      setAddOpen(false);
      setCreatedTempPassword({
        name: input.name,
        email: input.email,
        tempPass: input.temporaryPassword,
      });

      if (data.member || data.companyUser) {
        const newMember = data.member || data.companyUser;
        if (newMember) {
          setMemberList((prev) => [newMember, ...prev]);
        }
      }

      setStatsData((prev: any) => {
        const currentTotal = prev.totalMembers ?? prev.totalReps ?? 0;
        const currentActive = prev.activeMembers ?? prev.activeReps ?? 0;
        return {
          ...prev,
          totalMembers: currentTotal + 1,
          activeMembers: currentActive + 1,
        };
      });

      setSuccess("Member created successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create member.");
    } finally {
      setAddLoading(false);
    }
  }

  async function handleToggleStatusSubmit() {
    if (!statusMember) return;
    setStatusLoading(true);
    setError("");
    setSuccess("");
    const newStatus = !statusMember.isActive;

    try {
      const res = await fetch(`/api/company/${companySlug}/users/${statusMember.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: newStatus }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || (newStatus ? "Failed to activate member." : "Failed to inactivate member."));
      }

      setMemberList((prev) =>
        prev.map((m) =>
          m.id === statusMember.id
            ? { ...m, isActive: newStatus, user: { ...m.user, isActive: newStatus } }
            : m
        )
      );

      setStatsData((prev: any) => {
        const currentActive = prev.activeMembers ?? prev.activeReps ?? 0;
        const currentInactive = prev.inactiveMembers ?? prev.inactiveReps ?? 0;
        return {
          ...prev,
          activeMembers: newStatus ? currentActive + 1 : Math.max(0, currentActive - 1),
          inactiveMembers: newStatus ? Math.max(0, currentInactive - 1) : currentInactive + 1,
        };
      });

      setSuccess(newStatus ? "Member activated successfully." : "Member inactivated successfully.");
      setStatusMember(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : newStatus ? "Failed to activate member." : "Failed to inactivate member.");
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleDeleteSubmit() {
    if (!deletingMember) return;
    setDeleteLoading(true);
    setError("");
    setSuccess("");

    try {
      const res = await fetch(`/api/company/${companySlug}/users/${deletingMember.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete member.");
      }

      setMemberList((prev) => prev.filter((m) => m.id !== deletingMember.id));

      setStatsData((prev: any) => {
        const currentTotal = prev.totalMembers ?? prev.totalReps ?? 0;
        const currentActive = prev.activeMembers ?? prev.activeReps ?? 0;
        const currentInactive = prev.inactiveMembers ?? prev.inactiveReps ?? 0;
        return {
          ...prev,
          totalMembers: Math.max(0, currentTotal - 1),
          activeMembers: deletingMember.isActive ? Math.max(0, currentActive - 1) : currentActive,
          inactiveMembers: !deletingMember.isActive ? Math.max(0, currentInactive - 1) : currentInactive,
        };
      });

      setSuccess("Member deleted successfully.");
      if (viewMemberId === deletingMember.id) {
        setViewMemberId(null);
      }
      setDeletingMember(null);

      // Auto-step back pagination if deleting last item on current page
      if (memberList.length <= 1 && currentPage > 1) {
        goToPage(currentPage - 1);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete member.");
    } finally {
      setDeleteLoading(false);
    }
  }

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (roleFilter !== "ALL") params.set("role", roleFilter);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    params.set("page", page.toString());
    router.push(`/c/${companySlug}/members?${params.toString()}`);
  }

  const startCount = totalMembers > 0 ? (currentPage - 1) * pageSize + 1 : 0;
  const endCount = Math.min(currentPage * pageSize, totalMembers);

  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxButtons = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxButtons - 1);
    if (end - start + 1 < maxButtons) {
      start = Math.max(1, end - maxButtons + 1);
    }
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  const pageNumbers = getPageNumbers();

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  const loginUrl = `${baseUrl}/c/${companySlug}/login`;

  return (
    <div className="space-y-6 relative">
      {/* Floating Toast Notifications Overlay */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
        {success && (
          <div className="pointer-events-auto rounded-2xl border border-emerald-200 bg-white p-4 shadow-xl text-xs font-bold text-emerald-800 flex items-center justify-between transition-all">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 shrink-0">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>{success}</span>
            </div>
            <button onClick={() => setSuccess("")} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="pointer-events-auto rounded-2xl border border-red-200 bg-white p-4 shadow-xl text-xs font-bold text-red-800 flex items-center justify-between transition-all">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-red-100 text-red-600 shrink-0">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <span>{error}</span>
            </div>
            <button onClick={() => setError("")} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* 1. Header & Add Member Action Button */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center bg-white p-6 rounded-2xl border border-[#ebe7f2] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#f1edff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
              Team Members
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs text-gray-500 font-medium">{companyName}</span>
          </div>
          <h1 className="mt-2 text-xl font-bold tracking-tight text-[#191621]">
            Company Users & Access Control
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage company administrators, managers, sales representatives, and operational staff permissions.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#4216b5]"
        >
          <Plus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {/* 2. Statistics Cards — DIRECTLY UNDER ADD MEMBER SECTION */}
      <MemberStats
        totalMembers={statsData.totalMembers ?? statsData.totalReps}
        activeMembers={statsData.activeMembers ?? statsData.activeReps}
        inactiveMembers={statsData.inactiveMembers ?? statsData.inactiveReps}
        totalCustomers={statsData.totalCustomers}
      />

      {/* 3. Member Filters Toolbar */}
      <MemberFilters
        search={search}
        roleFilter={roleFilter}
        statusFilter={statusFilter}
        availableRoles={availableRoles}
        onSearchChange={(val) => {
          setSearch(val);
          handleFilter(val, roleFilter, statusFilter);
        }}
        onRoleChange={(val) => {
          setRoleFilter(val);
          handleFilter(search, val, statusFilter);
        }}
        onStatusChange={(val) => {
          setStatusFilter(val);
          handleFilter(search, roleFilter, val);
        }}
        onClear={handleClearFilters}
      />

      {/* Members Table */}
      <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Assigned Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#f1edff]">
              {memberList.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-gray-400">
                    No team members found matching criteria. Click "Add Member" to create one.
                  </td>
                </tr>
              ) : (
                memberList.map((member) => {
                  const roleName = member.role.toUpperCase();
                  const isAdmin = roleName === "ADMIN" || roleName === "SUPERADMIN";

                  return (
                    <tr
                      key={member.id}
                      onClick={() => setViewMemberId(member.id)}
                      className="hover:bg-[#faf9fc] cursor-pointer transition"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              isAdmin ? "bg-[#f1edff] text-[#5420d8]" : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {isAdmin ? <ShieldCheck className="h-4.5 w-4.5" /> : <UserRound className="h-4.5 w-4.5" />}
                          </div>
                          <div>
                            <p className="font-bold text-[#191621]">{member.user.name || "Unnamed User"}</p>
                            <p className="text-[11px] text-gray-500">{member.user.email}</p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            isAdmin
                              ? "bg-[#f1edff] text-[#5420d8] border border-[#ddd1ff]"
                              : "bg-gray-100 text-gray-700 border border-gray-200"
                          }`}
                        >
                          {roleName}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${
                            member.isActive ? "text-emerald-700" : "text-gray-400"
                          }`}
                        >
                          <span
                            className={`h-2 w-2 rounded-full ${
                              member.isActive ? "bg-emerald-500" : "bg-gray-400"
                            }`}
                          />
                          {member.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-gray-500">
                        {new Date(member.createdAt).toLocaleDateString("en-US", {
                          dateStyle: "medium",
                        })}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalMembers > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 gap-3 text-xs text-gray-500">
            <div>
              Showing <span className="font-semibold text-gray-800">{startCount}</span>–<span className="font-semibold text-gray-800">{endCount}</span> of <span className="font-semibold text-gray-800">{totalMembers}</span> members
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5 flex-wrap">
                {/* Previous Arrow Button */}
                <button
                  type="button"
                  title="Previous Page"
                  disabled={currentPage <= 1}
                  onClick={() => goToPage(currentPage - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] bg-white text-gray-700 hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:hover:border-[#e2ddec] transition"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>

                {/* Numbered Page Buttons */}
                {pageNumbers.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    className={`flex h-8 min-w-[32px] px-2.5 items-center justify-center rounded-lg border text-xs font-bold transition ${
                      p === currentPage
                        ? "bg-[#5420d8] text-white border-[#5420d8] shadow-xs"
                        : "bg-white text-gray-700 border-[#e2ddec] hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8]"
                    }`}
                  >
                    {p}
                  </button>
                ))}

                {/* Next Arrow Button */}
                <button
                  type="button"
                  title="Next Page"
                  disabled={currentPage >= totalPages}
                  onClick={() => goToPage(currentPage + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] bg-white text-gray-700 hover:bg-[#f1edff] hover:text-[#5420d8] hover:border-[#5420d8] disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:hover:border-[#e2ddec] transition"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* CREATE MEMBER MODAL */}
      {/* SALES REPRESENTATIVE REGISTRATION MODAL */}
      {addOpen && (
        <SalesRepRegistrationDialog
          companySlug={companySlug}
          companyName={companyName}
          availableRoles={availableRoles}
          defaultRole={addRole || "STAFF"}
          onClose={() => setAddOpen(false)}
          onSubmit={handleCreateSalesRepSubmit}
          loading={addLoading}
        />
      )}

      {/* TEMPORARY PASSWORD DISPLAY MODAL */}
      {createdTempPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
            <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17141f]">Member Created Successfully</h3>
                  <p className="text-[10px] text-gray-500">Save credentials securely</p>
                </div>
              </div>
              <button onClick={() => setCreatedTempPassword(null)} className="text-gray-400 hover:text-gray-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-xl bg-[#faf9fc] p-3 border border-[#ebe7f2]">
                <p className="text-[10px] text-gray-500 font-bold uppercase">Member</p>
                <p className="text-xs font-bold text-[#191621] mt-0.5">{createdTempPassword.name}</p>
                <p className="text-[11px] text-gray-500">{createdTempPassword.email}</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Temporary Password
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-[#e2ddec] bg-white p-2">
                  <code className="flex-1 font-mono text-xs font-bold text-[#5420d8] px-2">
                    {createdTempPassword.tempPass}
                  </code>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createdTempPassword.tempPass);
                      setCopiedPass(true);
                      setTimeout(() => setCopiedPass(false), 2000);
                    }}
                    className="flex items-center gap-1 rounded-lg bg-[#f1edff] px-3 py-1.5 text-xs font-bold text-[#5420d8]"
                  >
                    {copiedPass ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Clipboard className="h-3.5 w-3.5" />}
                    {copiedPass ? "Copied" : "Copy"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Company Login URL
                </label>
                <div className="rounded-xl border border-[#e2ddec] bg-gray-50 px-3 py-2 text-[11px] font-mono text-gray-700 truncate">
                  {loginUrl}
                </div>
              </div>
            </div>

            <div className="mt-6 border-t border-[#f1edff] pt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setCreatedTempPassword(null)}
                className="rounded-xl bg-[#191621] px-5 py-2 text-xs font-bold text-white hover:bg-[#302b38]"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MEMBER VIEW DRAWER */}
      {viewMemberId && (
        <MemberViewDrawer
          companySlug={companySlug}
          memberId={viewMemberId}
          memberData={memberList.find((m) => m.id === viewMemberId)}
          onClose={() => setViewMemberId(null)}
          onUpdate={(m) => setEditingMember(m)}
          onToggleStatus={(m) => setStatusMember(m)}
          onDelete={(m) => setDeletingMember(m)}
        />
      )}

      {/* EDIT MEMBER MODAL */}
      {editingMember && (
        <SalesRepRegistrationDialog
          companySlug={companySlug}
          companyName={companyName}
          availableRoles={availableRoles}
          defaultRole={editingMember.role || "STAFF"}
          initialData={editingMember}
          mode="edit"
          onClose={() => setEditingMember(null)}
          onSubmit={async (input: any) => {
            const res = await fetch(`/api/company/${companySlug}/users/${editingMember.id}`, {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(input),
            });
            const data = await res.json();
            if (!res.ok) {
              throw new Error(data.error || "Unable to update member.");
            }
            const updatedMember = data.member || data.companyUser;
            setMemberList((prev) =>
              prev.map((m) =>
                m.id === editingMember.id
                  ? updatedMember
                    ? updatedMember
                    : {
                        ...m,
                        role: input.role || m.role,
                        user: { ...m.user, ...input, name: input.name || m.user.name },
                      }
                  : m
              )
            );
            setSuccess("Member updated successfully.");
            setEditingMember(null);
            router.refresh();
          }}
          loading={false}
        />
      )}

      {/* DELETE MEMBER MODAL */}
      {deletingMember && (
        <TenantDeleteModal
          companySlug={companySlug}
          member={deletingMember}
          onClose={() => setDeletingMember(null)}
          onSuccess={(msg) => {
            setMemberList((prev) => prev.filter((m) => m.id !== deletingMember.id));
            setStatsData((prev: any) => {
              const currentTotal = prev.totalMembers ?? prev.totalReps ?? 0;
              const currentActive = prev.activeMembers ?? prev.activeReps ?? 0;
              const currentInactive = prev.inactiveMembers ?? prev.inactiveReps ?? 0;
              return {
                ...prev,
                totalMembers: Math.max(0, currentTotal - 1),
                activeMembers: deletingMember.isActive ? Math.max(0, currentActive - 1) : currentActive,
                inactiveMembers: !deletingMember.isActive ? Math.max(0, currentInactive - 1) : currentInactive,
              };
            });
            if (viewMemberId === deletingMember.id) {
              setViewMemberId(null);
            }
            setSuccess(msg);
            router.refresh();
          }}
        />
      )}

      {/* STATUS MEMBER MODAL */}
      {statusMember && (
        <TenantStatusModal
          companySlug={companySlug}
          member={statusMember}
          onClose={() => setStatusMember(null)}
          onSuccess={(msg) => {
            const newStatus = !statusMember.isActive;
            setMemberList((prev) =>
              prev.map((m) =>
                m.id === statusMember.id
                  ? { ...m, isActive: newStatus, user: { ...m.user, isActive: newStatus } }
                  : m
              )
            );
            setStatsData((prev: any) => {
              const currentActive = prev.activeMembers ?? prev.activeReps ?? 0;
              const currentInactive = prev.inactiveMembers ?? prev.inactiveReps ?? 0;
              return {
                ...prev,
                activeMembers: newStatus ? currentActive + 1 : Math.max(0, currentActive - 1),
                inactiveMembers: newStatus ? Math.max(0, currentInactive - 1) : currentInactive + 1,
              };
            });
            setSuccess(msg);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function TenantEditModal({
  companySlug,
  member,
  availableRoles,
  onClose,
  onSuccess,
}: {
  companySlug: string;
  member: Member;
  availableRoles: string[];
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [name, setName] = useState(member.user.name || "");
  const [email, setEmail] = useState(member.user.email);
  const [role, setRole] = useState(member.role);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/company/${companySlug}/users/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, role }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to update user.");
      }

      onSuccess("User updated successfully.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update user.");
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
              <h3 className="text-sm font-bold text-[#17141f]">Edit Member Profile</h3>
              <p className="text-[10px] text-gray-500">Update member details and permissions</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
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
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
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
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
            >
              {availableRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#f1edff]">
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

function TenantDeleteModal({
  companySlug,
  member,
  onClose,
  onSuccess,
}: {
  companySlug: string;
  member: Member;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/company/${companySlug}/users/${member.id}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to delete user.");
      }

      onSuccess("User deleted successfully.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete user.");
    } finally {
      setLoading(false);
    }
  };

  const isLastAdminError = error.includes("at least one active administrator");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-[420px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2]">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-100 text-red-600">
              <Trash2 className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Delete Company Member?</h3>
              <p className="text-[10px] text-gray-500">Remove team membership</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          isLastAdminError ? (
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
            Are you sure you want to delete <span className="font-bold text-[#17141f]">{member.user.name || member.user.email}</span>? This action cannot be undone.
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-4 border-t border-[#f1edff]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            {isLastAdminError ? "Close" : "Cancel"}
          </button>
          {!isLastAdminError && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {loading ? "Deleting..." : "Delete Member"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function TenantStatusModal({
  companySlug,
  member,
  onClose,
  onSuccess,
}: {
  companySlug: string;
  member: Member;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const targetActive = !member.isActive;

  const handleToggle = async () => {
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/company/${companySlug}/users/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: targetActive }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || "Unable to change user status.");
      }

      onSuccess(targetActive ? "Member activated successfully." : "Member deactivated successfully.");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change user status.");
    } finally {
      setLoading(false);
    }
  };

  const isLastAdminError = error.includes("at least one active administrator");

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
                {targetActive ? "Activate" : "Deactivate"} Company Member?
              </h3>
              <p className="text-[10px] text-gray-500">Toggle member active status</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        {error ? (
          isLastAdminError ? (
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
              ? `${member.user.name || member.user.email} will be allowed to log in again.`
              : `${member.user.name || member.user.email} will no longer be able to log in.`}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-5 mt-4 border-t border-[#f1edff]">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
          >
            {isLastAdminError ? "Close" : "Cancel"}
          </button>
          {!isLastAdminError && (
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

{/* ============================================================
    COMPANY USER MANAGEMENT FIX - END
    ============================================================ */}