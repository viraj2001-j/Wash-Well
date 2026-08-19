"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Member } from "../types";
import { MemberCard } from "./member-card";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Table presentation component rendering member rows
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

export function MemberTable({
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
    <div className="overflow-hidden rounded-2xl border border-[#ebe7f2] bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#ebe7f2] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-500">
            <tr>
              <th className="px-6 py-4">User</th>
              <th className="px-6 py-4">Emp ID</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Start Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1edff]">
            {members.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400">
                  No team members found. Click "Add User" to create one.
                </td>
              </tr>
            ) : (
              members.map((member) => (
                <MemberCard
                  key={member.id}
                  member={member}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusToggle={onStatusToggle}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 text-xs text-gray-500">
          <div>
            Showing {members.length} of {totalMembers} members
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => onPageChange(currentPage - 1)}
              className="flex h-8 items-center gap-1 rounded-lg border border-[#e2ddec] bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <span className="text-xs font-semibold text-[#191621]">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange(currentPage + 1)}
              className="flex h-8 items-center gap-1 rounded-lg border border-[#e2ddec] bg-white px-3 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
