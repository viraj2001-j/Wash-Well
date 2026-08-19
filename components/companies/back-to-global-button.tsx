"use client";

import { useTransition } from "react";

import {
  returnToGlobalSession,
} from "@/app/actions/company-session-actions";

export default function BackToGlobalButton() {
  const [pending, startTransition] =
    useTransition();

  function handleBack() {
    if (pending) {
      return;
    }

    startTransition(async () => {
      await returnToGlobalSession();
    });
  }

  return (
    <button
      type="button"
      onClick={handleBack}
      disabled={pending}
      className="
        inline-flex
        h-9
        items-center
        justify-center
        rounded-lg
        border
        border-neutral-200
        bg-white
        px-4
        text-xs
        font-medium
        text-neutral-700
        transition
        hover:bg-neutral-50
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {pending
        ? "Returning..."
        : "Back to Super Admin"}
    </button>
  );
}