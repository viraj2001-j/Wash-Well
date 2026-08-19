"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import type { MembersPageProps } from "./types";
import { useCompanyMembers } from "./hooks/use-company-members";
import { MembersHeader } from "./components/members-header";
import { MembersToolbar } from "./components/members-toolbar";
import { MembersList } from "./components/members-list";
import { CreateMemberDialog } from "./components/create-member-dialog";
import { EditMemberDialog } from "./components/edit-member-dialog";
import { DeleteMemberDialog } from "./components/delete-member-dialog";
import { MemberStatusDialog } from "./components/member-status-dialog";
import { TemporaryPasswordDialog } from "./components/temporary-password-dialog";

{/* ============================================================
    COMPANY MEMBERS - START
    Responsibility: Main orchestrator component for company member management
    ============================================================ */}

export default function MembersClient({
  companySlug,
  companyName,
  members,
  currentPage,
  totalPages,
  totalMembers,
  pageSize,
  availableRoles,
}: MembersPageProps) {
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("ALL");

  const {
    createOpen,
    editingMember,
    deletingMember,
    statusMember,
    createdCredentials,
    actionLoading,
    error,
    success,
    defaultRole,
    setError,
    setSuccess,
    openCreateDialog,
    closeCreateDialog,
    setEditingMember,
    setDeletingMember,
    setStatusMember,
    setCreatedCredentials,
    handleCreateMember,
    handleEditMember,
    handleDeleteMember,
    handleToggleStatus,
  } = useCompanyMembers(companySlug, availableRoles);

  function handlePageChange(page: number) {
    if (page < 1 || page > totalPages || page === currentPage) return;
    router.push(`/c/${companySlug}/members?page=${page}`);
  }

  const filteredMembers = members.filter((member) => {
    const query = searchQuery.trim().toLowerCase();
    const nameMatch = (member.user.name || "").toLowerCase().includes(query);
    const emailMatch = member.user.email.toLowerCase().includes(query);
    const usernameMatch = (member.user.username || "").toLowerCase().includes(query);

    const matchesSearch = !query || nameMatch || emailMatch || usernameMatch;
    const matchesRole =
      selectedRoleFilter === "ALL" ||
      member.role.toUpperCase() === selectedRoleFilter.toUpperCase();

    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      {/* Alert Banner: Success */}
      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-bold text-emerald-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{success}</span>
          </div>
          <button onClick={() => setSuccess("")} className="text-emerald-600 hover:text-emerald-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Alert Banner: Error */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-bold text-red-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError("")} className="text-red-600 hover:text-red-900">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Header Banner */}
      <MembersHeader companyName={companyName} onAddClick={openCreateDialog} />

      {/* Search & Filter Toolbar */}
      <MembersToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedRole={selectedRoleFilter}
        onRoleChange={setSelectedRoleFilter}
        availableRoles={availableRoles}
      />

      {/* Members Table */}
      <MembersList
        members={filteredMembers}
        currentPage={currentPage}
        totalPages={totalPages}
        totalMembers={totalMembers}
        onPageChange={handlePageChange}
        onEdit={(m) => setEditingMember(m)}
        onDelete={(m) => setDeletingMember(m)}
        onStatusToggle={(m) => setStatusMember(m)}
      />

      {/* Dialog: Create Member */}
      {createOpen && (
        <CreateMemberDialog
          companyName={companyName}
          availableRoles={availableRoles}
          defaultRole={defaultRole}
          onClose={closeCreateDialog}
          onSubmit={handleCreateMember}
          loading={actionLoading}
        />
      )}

      {/* Dialog: Temporary Credentials Reveal */}
      {createdCredentials && (
        <TemporaryPasswordDialog
          companySlug={companySlug}
          credentials={createdCredentials}
          onClose={() => setCreatedCredentials(null)}
        />
      )}

      {/* Dialog: Edit Member */}
      {editingMember && (
        <EditMemberDialog
          member={editingMember}
          availableRoles={availableRoles}
          onClose={() => setEditingMember(null)}
          onSubmit={handleEditMember}
          loading={actionLoading}
        />
      )}

      {/* Dialog: Delete Member */}
      {deletingMember && (
        <DeleteMemberDialog
          member={deletingMember}
          onClose={() => setDeletingMember(null)}
          onConfirm={handleDeleteMember}
          loading={actionLoading}
          error={error}
        />
      )}

      {/* Dialog: Status Toggle */}
      {statusMember && (
        <MemberStatusDialog
          member={statusMember}
          onClose={() => setStatusMember(null)}
          onConfirm={handleToggleStatus}
          loading={actionLoading}
          error={error}
        />
      )}
    </div>
  );
}

{/* ============================================================
    COMPANY MEMBERS - END
    ============================================================ */}
