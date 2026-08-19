"use client";

import type { Member } from "../types";
import { MemberTable } from "./member-table";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: List orchestrator for member collection
// ============================================================

type Props = {
  members: Member[];
  currentPage: number;
  totalPages: number;
  totalMembers: number;
  onPageChange: (page: number) => void;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onStatusToggle: (member: Member) => void;
};

export function MembersList({
  members,
  currentPage,
  totalPages,
  totalMembers,
  onPageChange,
  onEdit,
  onDelete,
  onStatusToggle,
}: Props) {
  return (
    <MemberTable
      members={members}
      currentPage={currentPage}
      totalPages={totalPages}
      totalMembers={totalMembers}
      onPageChange={onPageChange}
      onEdit={onEdit}
      onDelete={onDelete}
      onStatusToggle={onStatusToggle}
    />
  );
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
