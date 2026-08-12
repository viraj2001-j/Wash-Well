// "use client";

// import { useEffect } from "react";
// import {
//   Building2,
//   CheckCircle2,
//   X,
//   XCircle,
// } from "lucide-react";

// import type {
//   ToastType,
// } from "./company-types";

// /* =========================================================
//    STAT CARD
// ========================================================= */

// export function StatCard({
//   icon,
//   label,
//   value,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: number;
// }) {
//   return (
//     <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
//       <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-600">
//         {icon}
//       </div>

//       <p className="text-xs font-medium text-gray-400">
//         {label}
//       </p>

//       <p className="mt-1 text-2xl font-semibold tracking-tight text-gray-950">
//         {value}
//       </p>
//     </div>
//   );
// }

// /* =========================================================
//    DRAWER SECTION
// ========================================================= */

// export function DrawerSection({
//   title,
//   description,
//   children,
//   right,
// }: {
//   title: string;
//   description: string;
//   children: React.ReactNode;
//   right?: React.ReactNode;
// }) {
//   return (
//     <section className="border-b border-gray-100 px-6 py-6">
//       <div className="mb-5 flex items-center justify-between">
//         <div>
//           <h3 className="text-sm font-semibold text-gray-950">
//             {title}
//           </h3>

//           <p className="mt-1 text-xs text-gray-400">
//             {description}
//           </p>
//         </div>

//         {right}
//       </div>

//       {children}
//     </section>
//   );
// }

// /* =========================================================
//    DETAIL ITEM
// ========================================================= */

// export function DetailItem({
//   icon,
//   label,
//   value,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: string | null;
// }) {
//   return (
//     <div className="flex gap-3">
//       <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-500">
//         {icon}
//       </div>

//       <div className="min-w-0">
//         <p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">
//           {label}
//         </p>

//         <p className="mt-1 break-words text-sm font-medium text-gray-900">
//           {value || "Not provided"}
//         </p>
//       </div>
//     </div>
//   );
// }

// /* =========================================================
//    SMALL INFO
// ========================================================= */

// export function SmallInfo({
//   label,
//   value,
// }: {
//   label: string;
//   value: string;
// }) {
//   return (
//     <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
//       <p className="text-[10px] font-semibold uppercase tracking-wide text-gray-400">
//         {label}
//       </p>

//       <p className="mt-1.5 text-sm font-semibold text-gray-900">
//         {value}
//       </p>
//     </div>
//   );
// }

// /* =========================================================
//    SMALL STAT
// ========================================================= */

// export function SmallStat({
//   icon,
//   label,
//   value,
// }: {
//   icon: React.ReactNode;
//   label: string;
//   value: string | number;
// }) {
//   return (
//     <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-4">
//       <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-white text-gray-500 shadow-sm">
//         {icon}
//       </div>

//       <p className="text-[10px] font-medium uppercase tracking-wide text-gray-400">
//         {label}
//       </p>

//       <p className="mt-1 text-sm font-semibold text-gray-900">
//         {value}
//       </p>
//     </div>
//   );
// }

// /* =========================================================
//    FORM FIELD
// ========================================================= */

// export function FormField({
//   label,
//   required,
//   children,
// }: {
//   label: string;
//   required?: boolean;
//   children: React.ReactNode;
// }) {
//   return (
//     <div>
//       <label className="mb-2 block text-xs font-semibold text-gray-700">
//         {label}

//         {required && (
//           <span className="ml-1 text-red-500">
//             *
//           </span>
//         )}
//       </label>

//       {children}
//     </div>
//   );
// }

// /* =========================================================
//    EMPTY STATE
// ========================================================= */

// export function EmptyState({
//   hasFilters,
//   onAdd,
// }: {
//   hasFilters: boolean;
//   onAdd: () => void;
// }) {
//   return (
//     <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
//       <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
//         <Building2 className="h-6 w-6 text-gray-400" />
//       </div>

//       <h3 className="mt-5 text-base font-semibold text-gray-950">
//         {hasFilters
//           ? "No companies found"
//           : "No companies yet"}
//       </h3>

//       <p className="mt-1 max-w-sm text-sm text-gray-500">
//         {hasFilters
//           ? "Try changing your search or filters."
//           : "Create your first company to get started."}
//       </p>

//       {!hasFilters && (
//         <button
//           onClick={onAdd}
//           className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gray-950 px-5 py-2.5 text-sm font-medium text-white"
//         >
//           <Building2 className="h-4 w-4" />
//           Add Company
//         </button>
//       )}
//     </div>
//   );
// }

// /* =========================================================
//    TOAST
// ========================================================= */

// export function Toast({
//   type,
//   message,
//   onClose,
// }: {
//   type: ToastType;
//   message: string;
//   onClose: () => void;
// }) {
//   useEffect(() => {
//     const timer = setTimeout(
//       onClose,
//       4000
//     );

//     return () =>
//       clearTimeout(timer);
//   }, [onClose]);

//   const success =
//     type === "success";

//   return (
//     <div className="fixed bottom-6 right-6 z-[100] w-[calc(100%-3rem)] max-w-sm">
//       <div
//         className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-2xl ${
//           success
//             ? "border-green-100"
//             : "border-red-100"
//         }`}
//       >
//         <div
//           className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
//             success
//               ? "bg-green-50 text-green-600"
//               : "bg-red-50 text-red-600"
//           }`}
//         >
//           {success ? (
//             <CheckCircle2 className="h-5 w-5" />
//           ) : (
//             <XCircle className="h-5 w-5" />
//           )}
//         </div>

//         <div className="min-w-0 flex-1">
//           <p className="text-sm font-semibold text-gray-950">
//             {success
//               ? "Success"
//               : "Something went wrong"}
//           </p>

//           <p className="mt-0.5 text-xs text-gray-500">
//             {message}
//           </p>
//         </div>

//         <button
//           type="button"
//           onClick={onClose}
//           className="text-gray-300 hover:text-gray-600"
//         >
//           <X className="h-4 w-4" />
//         </button>
//       </div>
//     </div>
//   );
// }




"use client";

import { useEffect } from "react";
import {
  Building2,
  CheckCircle2,
  X,
  XCircle,
} from "lucide-react";

import type {
  ToastType,
} from "./company-types";

/* =========================================================
   STAT CARD
========================================================= */

export function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_6px_24px_rgba(15,23,42,0.05)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_10px_30px_rgba(15,23,42,0.08)]">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600 transition-colors group-hover:bg-slate-900 group-hover:text-white">
        {icon}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   DRAWER SECTION
========================================================= */

export function DrawerSection({
  title,
  description,
  children,
  right,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <section className="border-b border-slate-100 px-6 py-7">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">
            {title}
          </h3>

          <p className="mt-1 text-xs leading-5 text-slate-400">
            {description}
          </p>
        </div>

        {right}
      </div>

      {children}
    </section>
  );
}

/* =========================================================
   DETAIL ITEM
========================================================= */

export function DetailItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500">
        {icon}
      </div>

      <div className="min-w-0 pt-0.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
          {label}
        </p>

        <p className="mt-1.5 break-words text-sm font-semibold leading-5 text-slate-800">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   SMALL INFO
========================================================= */

export function SmallInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-colors hover:bg-slate-100/70">
      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </p>

      <p className="mt-2 text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   SMALL STAT
========================================================= */

export function SmallStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 transition-colors hover:bg-slate-100/70">
      <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 shadow-sm">
        {icon}
      </div>

      <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400">
        {label}
      </p>

      <p className="mt-1.5 text-sm font-bold text-slate-800">
        {value}
      </p>
    </div>
  );
}

/* =========================================================
   FORM FIELD
========================================================= */

export function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-[11px] font-bold uppercase tracking-[0.06em] text-slate-600">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {children}
    </div>
  );
}

/* =========================================================
   EMPTY STATE
========================================================= */

export function EmptyState({
  hasFilters,
  onAdd,
}: {
  hasFilters: boolean;
  onAdd: () => void;
}) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 shadow-sm">
        <Building2 className="h-7 w-7 text-slate-400" />
      </div>

      <h3 className="mt-5 text-base font-bold text-slate-900">
        {hasFilters
          ? "No companies found"
          : "No companies yet"}
      </h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {hasFilters
          ? "Try changing your search or filters."
          : "Create your first company to get started."}
      </p>

      {!hasFilters && (
        <button
          onClick={onAdd}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md"
        >
          <Building2 className="h-4 w-4" />
          Add Company
        </button>
      )}
    </div>
  );
}

/* =========================================================
   TOAST
========================================================= */

export function Toast({
  type,
  message,
  onClose,
}: {
  type: ToastType;
  message: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(
      onClose,
      4000
    );

    return () =>
      clearTimeout(timer);
  }, [onClose]);

  const success =
    type === "success";

  return (
    <div className="fixed bottom-6 right-6 z-[100] w-[calc(100%-3rem)] max-w-sm">
      <div
        className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.15)] ${
          success
            ? "border-emerald-100"
            : "border-red-100"
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            success
              ? "bg-emerald-50 text-emerald-600"
              : "bg-red-50 text-red-600"
          }`}
        >
          {success ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : (
            <XCircle className="h-5 w-5" />
          )}
        </div>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="text-sm font-bold text-slate-900">
            {success
              ? "Success"
              : "Something went wrong"}
          </p>

          <p className="mt-1 text-xs leading-5 text-slate-500">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1 text-slate-300 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
