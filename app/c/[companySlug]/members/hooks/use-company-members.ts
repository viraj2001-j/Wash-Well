import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Member, CreateMemberInput, EditMemberInput } from "../types";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

export function useCompanyMembers(companySlug: string, initialAvailableRoles: string[]) {
  const router = useRouter();

  // Modals state
  const [createOpen, setCreateOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [deletingMember, setDeletingMember] = useState<Member | null>(null);
  const [statusMember, setStatusMember] = useState<Member | null>(null);

  // Temporary credentials popup state
  const [createdCredentials, setCreatedCredentials] = useState<{
    name: string;
    username: string;
    email: string;
    tempPass: string;
  } | null>(null);

  // Loading states
  const [actionLoading, setActionLoading] = useState(false);

  // Notifications
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const defaultRole = initialAvailableRoles[0] || "ADMIN";

  function openCreateDialog() {
    setError("");
    setSuccess("");
    setCreateOpen(true);
  }

  function closeCreateDialog() {
    setCreateOpen(false);
  }

  async function handleCreateMember(input: CreateMemberInput) {
    setActionLoading(true);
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
        throw new Error(data?.error || "Unable to create user.");
      }

      setCreateOpen(false);
      if (data.temporaryPassword) {
        setCreatedCredentials({
          name: input.name,
          username: input.username,
          email: input.email,
          tempPass: data.temporaryPassword,
        });
      }

      setSuccess("Company user created successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create user.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleEditMember(memberId: string, input: EditMemberInput) {
    setActionLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/company/${companySlug}/users/${memberId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Unable to update user.");
      }

      setEditingMember(null);
      setSuccess("User updated successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update user.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDeleteMember(memberId: string) {
    setActionLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/company/${companySlug}/users/${memberId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Unable to delete user.");
      }

      setDeletingMember(null);
      setSuccess("User deleted successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete user.");
    } finally {
      setActionLoading(false);
    }
  }

  async function handleToggleStatus(member: Member) {
    setActionLoading(true);
    setError("");

    const targetActive = !member.isActive;

    try {
      const response = await fetch(`/api/company/${companySlug}/users/${member.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: targetActive }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "Unable to change user status.");
      }

      setStatusMember(null);
      setSuccess(
        targetActive ? "Member activated successfully." : "Member deactivated successfully."
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to change user status.");
    } finally {
      setActionLoading(false);
    }
  }

  return {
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
  };
}

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
