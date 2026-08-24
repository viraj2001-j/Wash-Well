"use client";

import {
  FormEvent,
  useState,
} from "react";



import { useParams, useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

import { createClient } from "@/lib/supabase/client";
import { createCompanyLoginSession } from "@/app/actions/company-login-actions";
import { changeOwnPassword } from "@/app/actions/user-actions";
import { companyLogin } from "./action";

export default function CompanyLoginPage() {
  const router = useRouter();
  const params = useParams();

  const rawSlug = params.companySlug || params.slug || "";
  const slug = String(rawSlug).trim();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [mustChangePasswordStep, setMustChangePasswordStep] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [targetCompanySlug, setTargetCompanySlug] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (loading) {
      return;
    }

    setError("");
    setLoading(true);

    try {
      if (!slug) {
        setError(
          "Company could not be identified."
        );

        return;
      }

      /*
       * --------------------------------------------------------
       * Supabase authentication (Client + Server Fallback)
       * --------------------------------------------------------
       */

      const supabase = createClient();
      let loginError: any = null;
      let authenticatedOnClient = false;

      try {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

        if (err) {
          loginError = err;
        } else {
          authenticatedOnClient = true;
        }
      } catch (err: any) {
        console.warn("Client Supabase auth fetch exception, falling back to server action:", err);
        loginError = err;
      }

      // If client-side fetch failed due to network / CORS / ad-blocker (AuthRetryableFetchError)
      const isFetchError =
        loginError?.name === "AuthRetryableFetchError" ||
        loginError?.message?.includes("Failed to fetch") ||
        (loginError && !loginError.status);

      if (!authenticatedOnClient && isFetchError) {
        try {
          const res = await companyLogin({
            slug,
            email: email.trim().toLowerCase(),
            password,
          });

          if (res.success) {
            if (res.role === "REP") {
              router.replace(`/c/${res.company.slug}/rep/dashboard`);
            } else {
              router.replace(`/c/${res.company.slug}/dashboard`);
            }
            router.refresh();
            return;
          }
        } catch (serverErr: any) {
          const msg = serverErr?.message || "";
          if (msg === "INVALID_CREDENTIALS") {
            setError("Invalid email or password.");
          } else if (msg === "COMPANY_NOT_FOUND") {
            setError("Company not found.");
          } else if (msg === "COMPANY_INACTIVE") {
            setError("This company is currently inactive.");
          } else if (msg === "COMPANY_ACCESS_DENIED") {
            setError("You do not have access to this company.");
          } else if (msg === "ACCOUNT_DISABLED" || msg === "COMPANY_ACCOUNT_DISABLED") {
            setError("Your account has been deactivated. Please contact your administrator.");
          } else {
            setError("Network connection issue. Please check your internet connection and try again.");
          }
          return;
        }
      } else if (loginError) {
        console.error("Company Supabase login error:", loginError);
        setError("Invalid email or password.");
        return;
      }

      /*
       * --------------------------------------------------------
       * Create company application session
       * --------------------------------------------------------
       */

      let result;

      try {
        result =
          await createCompanyLoginSession(
            slug
          );
      } catch (sessionError) {
        console.error(
          "Company session error:",
          sessionError
        );

        const message =
          sessionError instanceof Error
            ? sessionError.message
            : "";

        /*
         * Sign out Supabase if the
         * application/company check fails.
         */

        await supabase.auth.signOut();

        if (
          message ===
          "COMPANY_NOT_FOUND"
        ) {
          setError(
            "Company not found."
          );
        } else if (
          message ===
          "COMPANY_DISABLED"
        ) {
          setError(
            "This company is currently inactive."
          );
        } else if (
          message ===
          "COMPANY_ACCESS_DENIED"
        ) {
          setError(
            "You do not have access to this company."
          );
        } else if (
          message ===
          "COMPANY_ACCESS_DISABLED" ||
          message ===
          "ACCOUNT_DISABLED"
        ) {
          // ============================================================
          // COMPANY USER ADMIN MANAGEMENT - START
          // Added for company admin update, delete and activate/deactivate
          // ============================================================
          setError(
            "Your account has been deactivated. Please contact your administrator."
          );
          // ============================================================
          // COMPANY USER ADMIN MANAGEMENT - END
          // ============================================================
        } else if (
          message ===
          "APPLICATION_USER_NOT_FOUND"
        ) {
          setError(
            "Your application account could not be found."
          );
        } else {
          setError(
            "Your company account could not be initialized."
          );
        }

        return;
      }

      /*
       * --------------------------------------------------------
       * Company login successful
       * --------------------------------------------------------
       */

      if (result.mustChangePassword) {
        setTargetCompanySlug(result.companySlug);
        setMustChangePasswordStep(true);
        return;
      }

      if (result.role === "REP") {
        router.replace(`/c/${result.companySlug}/rep/dashboard`);
      } else {
        router.replace(`/c/${result.companySlug}/dashboard`);
      }

      router.refresh();
    } catch (loginError) {
      console.error(
        "Company login error:",
        loginError
      );

      setError(
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await changeOwnPassword({ newPassword });

      const companySlugToUse = targetCompanySlug || slug;

      /*
       * --------------------------------------------------------
       * Re-authenticate Supabase client with new password
       * --------------------------------------------------------
       */
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password: newPassword,
      });

      if (signInError) {
        console.warn("Supabase re-auth note:", signInError.message);
      }

      /*
       * --------------------------------------------------------
       * Re-issue application session cookie with updated state
       * --------------------------------------------------------
       */
      const sessionResult = await createCompanyLoginSession(companySlugToUse);

      // ============================================================
      // COMPANY FIRST LOGIN / PASSWORD CHANGE FIX - START
      // Fix temporary password → new password → company dashboard flow
      // ============================================================
      if (sessionResult.role === "REP") {
        window.location.href = `/c/${companySlugToUse}/rep/customers`;
      } else {
        window.location.href = `/c/${companySlugToUse}/dashboard`;
      }
      // ============================================================
      // COMPANY FIRST LOGIN / PASSWORD CHANGE FIX - END
      // ============================================================
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to change password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  if (mustChangePasswordStep) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f5f3fa] px-4">
        <div className="w-full max-w-[420px] rounded-2xl bg-white p-8 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-100 text-[#5420d8]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <p>aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
                Security Requirement
              </p>
              <h1 className="text-xl font-bold text-[#111]">
                Change Temporary Password
              </h1>
            </div>
          </div>

          <p className="mb-6 text-xs text-neutral-500">
            For security reasons, you must set a new password before accessing your company dashboard.
          </p>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-xs font-semibold text-[#333]"
              >
                New Password
              </label>

              <input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                placeholder="At least 8 characters"
                className="h-11 w-full rounded-full border border-[#e5e5e5] px-5 text-sm outline-none focus:border-[#5420d8]"
              />
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-xs font-semibold text-[#333]"
              >
                Confirm New Password
              </label>

              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                disabled={loading}
                placeholder="Re-enter new password"
                className="h-11 w-full rounded-full border border-[#e5e5e5] px-5 text-sm outline-none focus:border-[#5420d8]"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-full bg-[#5420d8] text-sm font-semibold text-white transition hover:bg-[#4618bf] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Updating Password..." : "Update & Continue to Dashboard"}
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f5f3fa] px-4">
      <div className="w-full max-w-[400px] rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-7">
          <p className="text-xs font-medium text-[#5420d8]">
            WASH & WELL
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#111]">
            Company Login
          </h1>

          <p className="mt-2 text-xs text-neutral-400">
            Sign in to your company account.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-medium text-[#333]"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(
                  event.target.value
                )
              }
              autoComplete="username"
              required
              disabled={loading}
              placeholder="Your email"
              className="
                h-11
                w-full
                rounded-full
                border
                border-[#e5e5e5]
                px-5
                text-sm
                outline-none
                focus:border-[#5420d8]
              "
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-xs font-medium text-[#333]"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              autoComplete="current-password"
              required
              disabled={loading}
              placeholder="Your password"
              className="
                h-11
                w-full
                rounded-full
                border
                border-[#e5e5e5]
                px-5
                text-sm
                outline-none
                focus:border-[#5420d8]
              "
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="
              h-11
              w-full
              rounded-full
              bg-[#5420d8]
              text-sm
              font-semibold
              text-white
              transition
              hover:bg-[#4618bf]
              disabled:cursor-not-allowed
              disabled:opacity-60
            "
          >
            {loading
              ? "Signing in..."
              : "Sign In"}
          </button>
        </form>
      </div>
    </main>
  );
}