"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Loader2,
  Mail,
  Phone,
  UserPlus,
  X,
} from "lucide-react";

export type CreatedAdminCredentials = {
  name: string;
  email: string;
  temporaryPassword: string;
};

type AddAdminModalProps = {
  companyName: string;
  companyId: string;
  creating: boolean;
  onClose: () => void;
  onSubmit: (data: {
    companyId: string;
    name: string;
    email: string;
    phone: string;
  }) => void;
  credentials?: CreatedAdminCredentials | null;
};

export default function AddAdminModal({
  companyName,
  companyId,
  creating,
  onClose,
  onSubmit,
  credentials = null,
}: AddAdminModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const adminCreated = Boolean(credentials);

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (!trimmedName) {
      setError("Admin name is required.");
      return;
    }

    if (!trimmedEmail) {
      setError("Admin email is required.");
      return;
    }

    onSubmit({
      companyId,
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
    });
  }

  async function copyCredentials() {
    if (!credentials) return;

    const text = [
      `Company: ${companyName}`,
      `Admin: ${credentials.name}`,
      `Email: ${credentials.email}`,
      `Temporary Password: ${credentials.temporaryPassword}`,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-[#191621]/30 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-admin-title"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_20px_60px_rgba(35,20,70,0.16)]">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <div className="flex items-center justify-between border-b border-[#ebe7f2] px-6 py-5">
          <div className="min-w-0">

            <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              Company Administration
            </p>

            <h2
              id="add-admin-title"
              className="text-[17px] font-bold tracking-[-0.03em] text-[#17141f]"
            >
              {adminCreated
                ? "Admin Created"
                : "Create Company Admin"}
            </h2>

            <p className="mt-1 truncate text-[9px] text-[#aaa5b1]">
              {companyName}
            </p>

          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={creating}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4ff] text-[#918b99] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8] disabled:cursor-not-allowed disabled:opacity-50"
            aria-label="Close"
          >
            <X
              className="h-4 w-4"
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* =====================================================
            SUCCESS / TEMPORARY CREDENTIALS
        ====================================================== */}

        {adminCreated && credentials ? (
          <div className="p-6">

            {/* Success icon */}

            <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#eafaf2] text-[#319d6d]">
              <Check
                className="h-6 w-6"
                strokeWidth={2}
              />
            </div>

            <h3 className="mt-5 text-[15px] font-bold text-[#27222f]">
              Admin account created successfully
            </h3>

            <p className="mt-2 text-[10px] leading-5 text-[#918b99]">
              Save these temporary credentials securely. The admin
              will be required to change the password after the
              first login.
            </p>

            {/* Credentials */}

            <div className="mt-5 overflow-hidden rounded-[15px] border border-[#ebe7f2] bg-[#faf9fc]">

              <div className="border-b border-[#ebe7f2] px-4 py-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                  Company
                </p>

                <p className="mt-1 text-[11px] font-semibold text-[#302b38]">
                  {companyName}
                </p>
              </div>

              <div className="grid sm:grid-cols-2">

                <div className="border-b border-[#ebe7f2] px-4 py-3 sm:border-r">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                    Admin Name
                  </p>

                  <p className="mt-1 text-[11px] font-semibold text-[#302b38]">
                    {credentials.name}
                  </p>
                </div>

                <div className="border-b border-[#ebe7f2] px-4 py-3">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                    Email
                  </p>

                  <p className="mt-1 break-all text-[11px] font-semibold text-[#302b38]">
                    {credentials.email}
                  </p>
                </div>

              </div>

              <div className="px-4 py-4">

                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                  Temporary Password
                </p>

                <div className="mt-2 flex items-center gap-2">

                  <div className="min-w-0 flex-1 overflow-hidden rounded-[10px] border border-[#ddd6ed] bg-white px-3 py-2.5">
                    <code className="block overflow-x-auto whitespace-nowrap text-[11px] font-bold tracking-[0.04em] text-[#5420d8]">
                      {credentials.temporaryPassword}
                    </code>
                  </div>

                  <button
                    type="button"
                    onClick={copyCredentials}
                    className="flex h-10 shrink-0 items-center gap-2 rounded-[10px] border border-[#ddd6ed] bg-white px-3 text-[9px] font-semibold text-[#5420d8] transition-all duration-200 hover:border-[#cbbbe9] hover:bg-[#f1edff]"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="h-3.5 w-3.5"
                          strokeWidth={2}
                        />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy
                          className="h-3.5 w-3.5"
                          strokeWidth={1.8}
                        />
                        Copy
                      </>
                    )}
                  </button>

                </div>

              </div>
            </div>

            {/* Warning */}

            <div className="mt-4 rounded-[13px] border border-[#f2dfb5] bg-[#fffaf0] px-4 py-3">
              <p className="text-[9px] font-semibold leading-5 text-[#9a7528]">
                This is a temporary password. The admin must
                change it after signing in for the first time.
              </p>
            </div>

            {/* Footer */}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-w-[100px] items-center justify-center rounded-full bg-[#5420d8] px-5 py-2.5 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5]"
              >
                Done
              </button>
            </div>

          </div>
        ) : (

          /* ===================================================
              CREATE FORM
          ==================================================== */

          <form onSubmit={handleSubmit}>

            <div className="p-6">

              {/* Company */}

              <div className="mb-5 rounded-[13px] border border-[#ebe7f2] bg-[#faf9fc] px-4 py-3">
                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                  Company
                </p>

                <p className="mt-1 text-[11px] font-bold text-[#302b38]">
                  {companyName}
                </p>

                <p className="mt-1 text-[8px] text-[#aaa5b1]">
                  This admin will only have access to this company.
                </p>
              </div>

              {/* Fields */}

              <div className="space-y-5">

                {/* Name */}

                <div>
                  <label
                    htmlFor="admin-name"
                    className="mb-2 block text-[11px] font-bold uppercase tracking-[0.06em] text-[#514a5d]"
                  >
                    Admin Name
                    <span className="ml-1 text-[#d94b5b]">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <UserPlus
                      className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <input
                      id="admin-name"
                      type="text"
                      value={name}
                      onChange={(event) => {
                        setName(event.target.value);
                        setError("");
                      }}
                      placeholder="Enter admin name"
                      autoComplete="name"
                      disabled={creating}
                      required
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08] disabled:cursor-not-allowed disabled:bg-[#faf9fc]"
                    />
                  </div>
                </div>

                {/* Email */}

                <div>
                  <label
                    htmlFor="admin-email"
                    className="mb-2 block text-[11px] font-bold uppercase tracking-[0.06em] text-[#514a5d]"
                  >
                    Email
                    <span className="ml-1 text-[#d94b5b]">
                      *
                    </span>
                  </label>

                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <input
                      id="admin-email"
                      type="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                      }}
                      placeholder="admin@company.com"
                      autoComplete="email"
                      disabled={creating}
                      required
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08] disabled:cursor-not-allowed disabled:bg-[#faf9fc]"
                    />
                  </div>
                </div>

                {/* Phone */}

                <div>
                  <label
                    htmlFor="admin-phone"
                    className="mb-2 block text-[11px] font-bold uppercase tracking-[0.06em] text-[#514a5d]"
                  >
                    Phone
                  </label>

                  <div className="relative">
                    <Phone
                      className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <input
                      id="admin-phone"
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        setError("");
                      }}
                      placeholder="077 123 4567"
                      autoComplete="tel"
                      disabled={creating}
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08] disabled:cursor-not-allowed disabled:bg-[#faf9fc]"
                    />
                  </div>
                </div>

              </div>

              {/* Error */}

              {error && (
                <div className="mt-5 rounded-[13px] border border-[#f2cfd4] bg-[#fff5f6] px-4 py-3 text-[10px] font-medium leading-5 text-[#b83243]">
                  {error}
                </div>
              )}

              {/* Password explanation */}

              <div className="mt-5 rounded-[13px] border border-[#e3dcf3] bg-[#f8f5ff] px-4 py-3">
                <p className="text-[9px] font-semibold text-[#5420d8]">
                  Temporary password
                </p>

                <p className="mt-1 text-[8px] leading-5 text-[#918b99]">
                  A secure temporary password will be generated
                  automatically when the admin account is created.
                  The admin will be required to change it after
                  the first login.
                </p>
              </div>

            </div>

            {/* =================================================
                FOOTER
            ================================================== */}

            <div className="flex flex-col-reverse gap-3 border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-4 sm:flex-row sm:justify-end">

              <button
                type="button"
                onClick={onClose}
                disabled={creating}
                className="rounded-full border border-[#ddd6ed] bg-white px-5 py-2.5 text-[10px] font-semibold text-[#5420d8] transition-all duration-200 hover:bg-[#f1edff] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={creating}
                className="inline-flex min-w-[135px] items-center justify-center gap-2 rounded-full bg-[#5420d8] px-5 py-2.5 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creating ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      strokeWidth={1.8}
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <UserPlus
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                    />
                    Create Admin
                  </>
                )}
              </button>

            </div>

          </form>
        )}
      </div>
    </div>
  );
}

