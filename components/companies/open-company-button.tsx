"use client";

import { useTransition } from "react";

import { enterCompany } from "@/app/actions/company-session-actions";

type Props = {
  companyId: string;
};

export default function OpenCompanyButton({
  companyId,
}: Props) {
  const [pending, startTransition] =
    useTransition();

  function handleOpen() {
    if (pending) {
      return;
    }

    startTransition(async () => {
      await enterCompany(companyId);
    });
  }

  return (
    <button
      type="button"
      onClick={handleOpen}
      disabled={pending}
      className="
        inline-flex
        h-9
        items-center
        justify-center
        rounded-4xl
        bg-[#5420d8]
        px-4
        text-xs
        font-semibold
        text-white
        transition
        hover:bg-[#4618bf]
        disabled:cursor-not-allowed
        disabled:opacity-60
      "
    >
      {pending
        ? "Opening..."
        : "Open Dashboard"}
    </button>
  );
}