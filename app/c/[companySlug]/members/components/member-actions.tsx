"use client";

import { Pencil, Power, Trash2 } from "lucide-react";
import type { Member } from "../types";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  member: Member;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onStatusToggle: (member: Member) => void;
};

export function MemberActions({
  member,
  onEdit,
  onDelete,
  onStatusToggle,
}: Props) {
  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        title="Edit Member"
        onClick={() => onEdit(member)}
        className="flex h-7 w-7 items-center justify-center rounded-lg border border-[#e2ddec] bg-white text-gray-600 hover:border-[#5420d8] hover:bg-[#f1edff] hover:text-[#5420d8] transition"
      >
        <Pencil className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        title="Delete Member"
        onClick={() => onDelete(member)}
        className="flex h-7 w-7 items-center justify-center rounded-lg border border-red-200 bg-white text-gray-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600 transition"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        title={member.isActive ? "Deactivate Member" : "Activate Member"}
        onClick={() => onStatusToggle(member)}
        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
          member.isActive
            ? "border-red-200 bg-white text-gray-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            : "border-emerald-200 bg-white text-gray-600 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600"
        }`}
      >
        <Power className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
