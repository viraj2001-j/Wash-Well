"use client";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Reusable active/inactive status badge component
// ============================================================

type Props = {
  active: boolean;
};

export function MemberStatusBadge({ active }: Props) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-[10px] font-bold ${
        active ? "text-emerald-700" : "text-gray-400"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          active ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
