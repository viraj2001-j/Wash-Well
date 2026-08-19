"use client";

import { FormEvent, useState } from "react";
import { Loader2, Pencil, X } from "lucide-react";
import type { Member, EditMemberInput } from "../types";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  member: Member;
  availableRoles: string[];
  onClose: () => void;
  onSubmit: (memberId: string, input: EditMemberInput) => Promise<void>;
  loading: boolean;
};

export function EditMemberDialog({
  member,
  availableRoles,
  onClose,
  onSubmit,
  loading,
}: Props) {
  const [name, setName] = useState(member.user.name || "");
  const [username, setUsername] = useState(member.user.username || "");
  const [email, setEmail] = useState(member.user.email);
  const [phone, setPhone] = useState(member.user.phone || "");
  const [employeeId, setEmployeeId] = useState(member.user.employeeId || "");
  const [role, setRole] = useState(member.role);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    await onSubmit(member.id, {
      name: name.trim(),
      username: username.trim() || undefined,
      email: email.trim().toLowerCase(),
      phone: phone.trim() || undefined,
      employeeId: employeeId.trim() || undefined,
      role,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-[480px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2] my-8">
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <Pencil className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Edit Member Profile</h3>
              <p className="text-[10px] text-gray-500">Update details for {member.user.email}</p>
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Employee ID
              </label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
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
                Phone Number
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              User Role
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
              className="rounded-xl border border-[#e2ddec] px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] disabled:opacity-50"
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

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
