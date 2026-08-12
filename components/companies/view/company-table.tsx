// "use client";

// import {
//   Building2,
//   ChevronRight,
//   Loader2,
//   Plus,
//   Users,
// } from "lucide-react";

// import type { Company } from "./company";

// type Props = {
//   companies: Company[];
//   loading: boolean;

//   selectedCompanyId: string | null;

//   hasFilters: boolean;

//   onCompanyClick: (
//     companyId: string
//   ) => void;

//   onAddCompany: () => void;
// };

// export default function CompanyTable({
//   companies,
//   loading,
//   selectedCompanyId,
//   hasFilters,
//   onCompanyClick,
//   onAddCompany,
// }: Props) {
//   return (
//     <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

//       {/* Table Header */}
//       <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-gray-100 bg-gray-50/70 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-400 lg:grid">
//         <span>Company</span>
//         <span>Type</span>
//         <span>Users</span>
//         <span>Status</span>
//         <span />
//       </div>

//       {/* Loading */}
//       {loading && (
//         <div className="flex min-h-[300px] items-center justify-center">
//           <div className="flex items-center gap-3 text-sm text-gray-500">
//             <Loader2 className="h-5 w-5 animate-spin" />
//             Loading companies...
//           </div>
//         </div>
//       )}

//       {/* Empty */}
//       {!loading && companies.length === 0 && (
//         <div className="flex min-h-[320px] flex-col items-center justify-center px-6 text-center">

//           <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100">
//             <Building2 className="h-6 w-6 text-gray-400" />
//           </div>

//           <h3 className="mt-5 text-base font-semibold text-gray-950">
//             {hasFilters
//               ? "No companies found"
//               : "No companies yet"}
//           </h3>

//           <p className="mt-1 max-w-sm text-sm text-gray-500">
//             {hasFilters
//               ? "Try changing your search or filters."
//               : "Create your first company to get started."}
//           </p>

//           {!hasFilters && (
//             <button
//               type="button"
//               onClick={onAddCompany}
//               className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gray-950 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black"
//             >
//               <Plus className="h-4 w-4" />
//               Add Company
//             </button>
//           )}
//         </div>
//       )}

//       {/* Companies */}
//       {!loading && companies.length > 0 && (
//         <div className="divide-y divide-gray-100">
//           {companies.map((company) => {
//             const selected =
//               selectedCompanyId === company.id;

//             return (
//               <button
//                 key={company.id}
//                 type="button"
//                 onClick={() =>
//                   onCompanyClick(company.id)
//                 }
//                 className={`group block w-full text-left transition ${
//                   selected
//                     ? "bg-gray-50"
//                     : "hover:bg-gray-50/70"
//                 }`}
//               >
//                 <div className="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">

//                   {/* Company */}
//                   <div className="flex items-center gap-4">

//                     {company.logo ? (
//                       <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
//                         <img
//                           src={company.logo}
//                           alt={company.name}
//                           className="h-full w-full object-contain"
//                         />
//                       </div>
//                     ) : (
//                       <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-white">
//                         <Building2 className="h-5 w-5" />
//                       </div>
//                     )}

//                     <div className="min-w-0">
//                       <p className="truncate text-sm font-semibold text-gray-950">
//                         {company.name}
//                       </p>

//                       <p className="mt-1 text-xs text-gray-400">
//                         {company.code}
//                       </p>
//                     </div>
//                   </div>

//                   {/* Type */}
//                   <div>
//                     <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700">
//                       {company.type.name}
//                     </span>
//                   </div>

//                   {/* Users */}
//                   <div className="flex items-center gap-2 text-sm text-gray-600">
//                     <Users className="h-4 w-4 text-gray-400" />
//                     {company._count.users}
//                   </div>

//                   {/* Status */}
//                   <div>
//                     {company.isActive ? (
//                       <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
//                         <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
//                         Active
//                       </span>
//                     ) : (
//                       <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
//                         <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
//                         Inactive
//                       </span>
//                     )}
//                   </div>

//                   {/* Arrow */}
//                   <div className="flex justify-end">
//                     <ChevronRight
//                       className={`h-5 w-5 transition ${
//                         selected
//                           ? "translate-x-1 text-gray-700"
//                           : "text-gray-300 group-hover:translate-x-1 group-hover:text-gray-700"
//                       }`}
//                     />
//                   </div>

//                 </div>
//               </button>
//             );
//           })}
//         </div>
//       )}
//     </section>
//   );
// }



"use client";

import {
  Building2,
  ChevronRight,
  Loader2,
  Plus,
  Users,
} from "lucide-react";

import type { Company } from "./company";

type Props = {
  companies: Company[];
  loading: boolean;

  selectedCompanyId: string | null;

  hasFilters: boolean;

  onCompanyClick: (
    companyId: string
  ) => void;

  onAddCompany: () => void;
};

export default function CompanyTable({
  companies,
  loading,
  selectedCompanyId,
  hasFilters,
  onCompanyClick,
  onAddCompany,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]">

      {/* Table Header */}
      <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400 lg:grid">
        <span>Company</span>
        <span>Type</span>
        <span>Users</span>
        <span>Status</span>
        <span />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex min-h-[300px] items-center justify-center bg-white">
          <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-slate-700" />
            Loading companies...
          </div>
        </div>
      )}

      {/* Empty */}
      {!loading && companies.length === 0 && (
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
              type="button"
              onClick={onAddCompany}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-md"
            >
              <Plus className="h-4 w-4" />
              Add Company
            </button>
          )}
        </div>
      )}

      {/* Companies */}
      {!loading && companies.length > 0 && (
        <div className="divide-y divide-slate-100">
          {companies.map((company) => {
            const selected =
              selectedCompanyId === company.id;

            return (
              <button
                key={company.id}
                type="button"
                onClick={() =>
                  onCompanyClick(company.id)
                }
                className={`group block w-full text-left transition-all duration-200 ${
                  selected
                    ? "bg-slate-50 shadow-[inset_3px_0_0_#0f172a]"
                    : "hover:bg-slate-50/80"
                }`}
              >
                <div className="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">

                  {/* Company */}
                  <div className="flex items-center gap-4">

                    {company.logo ? (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
                        <img
                          src={company.logo}
                          alt={company.name}
                          className="h-full w-full object-contain"
                        />
                      </div>
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
                        <Building2 className="h-5 w-5" />
                      </div>
                    )}

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {company.name}
                      </p>

                      <p className="mt-1 text-xs font-medium tracking-wide text-slate-400">
                        {company.code}
                      </p>
                    </div>
                  </div>

                  {/* Type */}
                  <div>
                    <span className="inline-flex rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                      {company.type.name}
                    </span>
                  </div>

                  {/* Users */}
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                      <Users className="h-4 w-4 text-slate-500" />
                    </span>
                    {company._count.users}
                  </div>

                  {/* Status */}
                  <div>
                    {company.isActive ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,0.12)]" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Arrow */}
                  <div className="flex justify-end">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent transition-all duration-200 group-hover:border-slate-200 group-hover:bg-white group-hover:shadow-sm">
                      <ChevronRight
                        className={`h-5 w-5 transition-all duration-200 ${
                          selected
                            ? "translate-x-1 text-slate-800"
                            : "text-slate-300 group-hover:translate-x-1 group-hover:text-slate-700"
                        }`}
                      />
                    </div>
                  </div>

                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
