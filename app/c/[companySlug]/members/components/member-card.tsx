"use client";

import { ShieldCheck, UserRound } from "lucide-react";
import type { Member } from "../types";
import { MemberActions } from "./member-actions";
import { MemberStatusBadge } from "./member-status-badge";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Individual member row presentation component
// ============================================================

type Props = {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onStatusToggle: (member: Member) => void;
};

export function MemberCard({
  member,
  onEdit,
  onDelete,
  onStatusToggle,
}: Props) {
  const roleName = member.role.toUpperCase();
  const isAdmin = roleName === "ADMIN" || roleName === "SUPERADMIN";

  const formattedDate = member.user.startDate
    ? new Date(member.user.startDate).toLocaleDateString("en-US", {
        dateStyle: "medium",
      })
    : new Date(member.createdAt).toLocaleDateString("en-US", {
        dateStyle: "medium",
      });

  return (
    <tr className="hover:bg-[#faf9fc] transition">
      {/* User Info */}
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          {member.user.profilePhoto ? (
            <img
              src={member.user.profilePhoto}
              alt={member.user.name || "Avatar"}
              className="h-9 w-9 shrink-0 rounded-xl object-cover border border-[#e2ddec]"
            />
          ) : (
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                isAdmin ? "bg-[#f1edff] text-[#5420d8]" : "bg-gray-100 text-gray-600"
              }`}
            >
              {isAdmin ? <ShieldCheck className="h-4.5 w-4.5" /> : <UserRound className="h-4.5 w-4.5" />}
            </div>
          )}
          <div>
            <div className="flex items-center gap-1.5">
              <p className="font-bold text-[#191621]">{member.user.name || "Unnamed User"}</p>
              {member.user.username && (
                <span className="text-[10px] font-mono text-[#5420d8] font-bold">
                  (@{member.user.username})
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-500">{member.user.email}</p>
            {member.user.phone && (
              <p className="text-[10px] text-gray-400 mt-0.5">{member.user.phone}</p>
            )}
          </div>
        </div>
      </td>

      {/* Employee ID */}
      <td className="px-6 py-4">
        {member.user.employeeId ? (
          <span className="font-mono text-xs font-bold text-gray-700 bg-gray-100 px-2 py-0.5 rounded-md">
            {member.user.employeeId}
          </span>
        ) : (
          <span className="text-gray-400 font-mono text-[11px]">—</span>
        )}
      </td>

      {/* Role */}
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

      {/* Status */}
      <td className="px-6 py-4">
        <MemberStatusBadge active={member.isActive} />
      </td>

      {/* Start Date */}
      <td className="px-6 py-4 text-gray-500">{formattedDate}</td>

      {/* Actions */}
      <td className="px-6 py-4 text-right">
        <MemberActions
          member={member}
          onEdit={onEdit}
          onDelete={onDelete}
          onStatusToggle={onStatusToggle}
        />
      </td>
    </tr>
  );
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
