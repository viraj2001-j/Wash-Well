"use client";

import { FormEvent, useState } from "react";
import { Loader2, UserPlus, X } from "lucide-react";
import type { CreateMemberInput } from "../types";

// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

type Props = {
  companyName: string;
  availableRoles: string[];
  defaultRole: string;
  onClose: () => void;
  onSubmit: (input: CreateMemberInput) => Promise<void>;
  loading: boolean;
};

export function CreateMemberDialog({
  companyName,
  availableRoles,
  defaultRole,
  onClose,
  onSubmit,
  loading,
}: Props) {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [dob, setDob] = useState("");
  const [role, setRole] = useState(defaultRole);
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [password, setPassword] = useState(generateRandomPassword());
  const [error, setError] = useState("");

  function generateRandomPassword() {
    const chars =
      "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Full Name is required.");
      return;
    }

    if (!username.trim()) {
      setError("Username is required.");
      return;
    }

    if (!email.trim()) {
      setError("Email Address is required.");
      return;
    }

    if (!phone.trim()) {
      setError("Phone Number is required.");
      return;
    }

    if (!startDate) {
      setError("Start Date is required.");
      return;
    }

    await onSubmit({
      name: name.trim(),
      username: username.trim(),
      employeeId: employeeId.trim() || undefined,
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      profilePhoto: profilePhoto.trim() || undefined,
      dob: dob || undefined,
      role,
      startDate,
      temporaryPassword: password,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-[560px] rounded-2xl bg-white p-6 shadow-xl border border-[#ebe7f2] my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#17141f]">Add New Member</h3>
              <p className="text-[10px] text-gray-500">Create access for {companyName}</p>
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
          {/* Row 1: Name & Username */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="John Silva"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Username *
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="john.silva"
              />
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="john@company.com"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="+94 77 123 4567"
              />
            </div>
          </div>

          {/* Row 3: Employee ID & User Role */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Employee ID <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
                placeholder="EMP-1042"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                User Role *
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
          </div>

          {/* Row 4: Start Date & Date of Birth */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Date of Birth <span className="text-gray-400 font-normal">(Optional)</span>
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              />
            </div>
          </div>

          {/* Profile Photo */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Profile Photo URL <span className="text-gray-400 font-normal">(Optional)</span>
            </label>
            <input
              type="url"
              value={profilePhoto}
              onChange={(e) => setProfilePhoto(e.target.value)}
              className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2.5 text-xs focus:border-[#5420d8] focus:outline-hidden"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          {/* Temporary Password */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
              Temporary Password
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                readOnly
                value={password}
                className="w-full rounded-xl border border-[#e2ddec] bg-gray-50 px-3.5 py-2.5 text-xs font-mono font-bold text-[#5420d8]"
              />
              <button
                type="button"
                onClick={() => setPassword(generateRandomPassword())}
                className="shrink-0 rounded-xl bg-[#5420d8] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#4216b5]"
              >
                Generate
              </button>
            </div>
          </div>

          {/* Buttons */}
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
              {loading ? "Creating..." : "Create User"}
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
