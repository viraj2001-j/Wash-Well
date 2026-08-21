"use client";

import { useTransition } from "react";
import { LogOut, Loader2 } from "lucide-react";
import { logout } from "@/app/actions/auth-actions";

export default function LogOutButton({
  companySlug,
}: {
  companySlug?: string;
}) {
  const [isPending, startTransition] = useTransition();

  function handleLogout() {
    startTransition(async () => {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (err) {
        console.error("Error clearing local storage:", err);
      }
      await logout(companySlug);
    });
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      title={isPending ? "Signing out..." : "Sign out"}
      aria-label={isPending ? "Signing out..." : "Sign out"}
      className="
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-[12px]
        text-[#918b9d]
        transition-all
        duration-200
        hover:bg-[#fff0f1]
        hover:text-[#d94b5b]
        disabled:cursor-not-allowed
        disabled:opacity-50
      "
    >
      {isPending ? (
        <Loader2
          className="h-[18px] w-[18px] animate-spin"
          strokeWidth={1.8}
        />
      ) : (
        <LogOut
          className="h-[18px] w-[18px]"
          strokeWidth={1.8}
        />
      )}
    </button>
  );
}