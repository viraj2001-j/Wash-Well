// "use client";

// import {
//   Building2,
//   CheckCircle2,
//   ChevronRight,
//   Filter,
//   Loader2,
//   Plus,
//   Search,
//   Users,
//   XCircle,
// } from "lucide-react";

// import type {
//   Company,
//   CompanyType,
//   Stats,
// } from "./company-types";

// import {
//   EmptyState,
//   StatCard,
// } from "./company-ui";

// type Props = {
//   companies: Company[];
//   companyTypes: CompanyType[];
//   stats: Stats;

//   search: string;
//   setSearch: (value: string) => void;

//   typeId: string;
//   setTypeId: (value: string) => void;

//   status: string;
//   setStatus: (value: string) => void;

//   loading: boolean;
//   loadingTypes: boolean;

//   error: string;

//   selectedCompanyId: string | null;

//   onOpenCompany: (
//     companyId: string
//   ) => void;

//   onAddCompany: () => void;
// };

// export default function CompanyList({
//   companies,
//   companyTypes,
//   stats,
//   search,
//   setSearch,
//   typeId,
//   setTypeId,
//   status,
//   setStatus,
//   loading,
//   loadingTypes,
//   error,
//   selectedCompanyId,
//   onOpenCompany,
//   onAddCompany,
// }: Props) {
//   return (
//     <>
//       {/* HEADER */}

//       <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-950 text-white">
//             <Building2 className="h-5 w-5" />
//           </div>

//           <h1 className="text-3xl font-semibold tracking-tight text-gray-950">
//             Companies
//           </h1>

//           <p className="mt-1 text-sm text-gray-500">
//             Manage all companies connected to your platform.
//           </p>
//         </div>

//         <button
//           onClick={onAddCompany}
//           className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gray-950 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-black"
//         >
//           <Plus className="h-4 w-4" />
//           Add Company
//         </button>
//       </div>

//       {/* STATS */}

//       <div className="mb-6 grid gap-4 sm:grid-cols-3">
//         <StatCard
//           icon={
//             <Building2 className="h-5 w-5" />
//           }
//           label="Total Companies"
//           value={stats.total}
//         />

//         <StatCard
//           icon={
//             <CheckCircle2 className="h-5 w-5" />
//           }
//           label="Active"
//           value={stats.active}
//         />

//         <StatCard
//           icon={
//             <XCircle className="h-5 w-5" />
//           }
//           label="Inactive"
//           value={stats.inactive}
//         />
//       </div>

//       {/* FILTERS */}

//       <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
//         <div className="flex flex-col gap-3 lg:flex-row">
//           <div className="relative flex-1">
//             <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//             <input
//               value={search}
//               onChange={(e) =>
//                 setSearch(e.target.value)
//               }
//               placeholder="Search company name or code..."
//               className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:bg-white focus:ring-4 focus:ring-gray-900/5"
//             />
//           </div>

//           <div className="relative">
//             <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//             <select
//               value={typeId}
//               onChange={(e) =>
//                 setTypeId(e.target.value)
//               }
//               disabled={loadingTypes}
//               className="h-11 min-w-[220px] appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-9 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//             >
//               <option value="">
//                 All company types
//               </option>

//               {companyTypes.map((type) => (
//                 <option
//                   key={type.id}
//                   value={type.id}
//                 >
//                   {type.name}
//                 </option>
//               ))}
//             </select>
//           </div>

//           <select
//             value={status}
//             onChange={(e) =>
//               setStatus(e.target.value)
//             }
//             className="h-11 min-w-[160px] rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//           >
//             <option value="all">
//               All status
//             </option>

//             <option value="active">
//               Active
//             </option>

//             <option value="inactive">
//               Inactive
//             </option>
//           </select>
//         </div>
//       </section>

//       {/* ERROR */}

//       {error && (
//         <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
//           {error}
//         </div>
//       )}

//       {/* TABLE */}

//       <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
//         <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-gray-100 bg-gray-50/70 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-400 lg:grid">
//           <span>Company</span>
//           <span>Type</span>
//           <span>Users</span>
//           <span>Status</span>
//           <span />
//         </div>

//         {loading ? (
//           <div className="flex min-h-[300px] items-center justify-center">
//             <div className="flex items-center gap-3 text-sm text-gray-500">
//               <Loader2 className="h-5 w-5 animate-spin" />
//               Loading companies...
//             </div>
//           </div>
//         ) : companies.length === 0 ? (
//           <EmptyState
//             hasFilters={
//               !!search ||
//               !!typeId ||
//               status !== "all"
//             }
//             onAdd={onAddCompany}
//           />
//         ) : (
//           <div className="divide-y divide-gray-100">
//             {companies.map((company) => {
//               const selected =
//                 selectedCompanyId ===
//                 company.id;

//               return (
//                 <button
//                   key={company.id}
//                   type="button"
//                   onClick={() =>
//                     onOpenCompany(
//                       company.id
//                     )
//                   }
//                   className={`group block w-full text-left transition ${
//                     selected
//                       ? "bg-gray-50"
//                       : "hover:bg-gray-50/70"
//                   }`}
//                 >
//                   <div className="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">
//                     {/* COMPANY */}

//                     <div className="flex items-center gap-4">
//                       {company.logo ? (
//                         <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">
//                           <img
//                             src={company.logo}
//                             alt={company.name}
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       ) : (
//                         <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-white">
//                           <Building2 className="h-5 w-5" />
//                         </div>
//                       )}

//                       <div className="min-w-0">
//                         <p className="truncate text-sm font-semibold text-gray-950">
//                           {company.name}
//                         </p>

//                         <p className="mt-1 text-xs text-gray-400">
//                           {company.code}
//                         </p>
//                       </div>
//                     </div>

//                     {/* TYPE */}

//                     <div>
//                       <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700">
//                         {company.type.name}
//                       </span>
//                     </div>

//                     {/* USERS */}

//                     <div className="flex items-center gap-2 text-sm text-gray-600">
//                       <Users className="h-4 w-4 text-gray-400" />
//                       {company._count.users}
//                     </div>

//                     {/* STATUS */}

//                     <div>
//                       {company.isActive ? (
//                         <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">
//                           <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
//                           Active
//                         </span>
//                       ) : (
//                         <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">
//                           <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />
//                           Inactive
//                         </span>
//                       )}
//                     </div>

//                     {/* ARROW */}

//                     <div className="flex justify-end">
//                       <ChevronRight
//                         className={`h-5 w-5 transition ${
//                           selected
//                             ? "translate-x-1 text-gray-700"
//                             : "text-gray-300 group-hover:translate-x-1 group-hover:text-gray-700"
//                         }`}
//                       />
//                     </div>
//                   </div>
//                 </button>
//               );
//             })}
//           </div>
//         )}
//       </section>
//     </>
//   );
// }



"use client";

import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Filter,
  Loader2,
  Plus,
  Search,
  Users,
  XCircle,
} from "lucide-react";

import type {
  Company,
  CompanyType,
  Stats,
} from "./company-types";

import {
  EmptyState,
  StatCard,
} from "./company-ui";

type Props = {
  companies: Company[];
  companyTypes: CompanyType[];
  stats: Stats;

  search: string;
  setSearch: (value: string) => void;

  typeId: string;
  setTypeId: (value: string) => void;

  status: string;
  setStatus: (value: string) => void;

  loading: boolean;
  loadingTypes: boolean;

  error: string;

  selectedCompanyId: string | null;

  onOpenCompany: (
    companyId: string
  ) => void;

  onAddCompany: () => void;
};

export default function CompanyList({
  companies,
  companyTypes,
  stats,
  search,
  setSearch,
  typeId,
  setTypeId,
  status,
  setStatus,
  loading,
  loadingTypes,
  error,
  selectedCompanyId,
  onOpenCompany,
  onAddCompany,
}: Props) {
  return (
    <>
      {/* HEADER */}

      <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
            Management
          </p>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8] shadow-[0_3px_12px_rgba(84,32,216,0.08)]">
              <Building2
                className="h-[20px] w-[20px]"
                strokeWidth={1.7}
              />
            </div>

            <h1 className="text-[28px] font-bold tracking-[-0.045em] text-[#17141f]">
              Companies
            </h1>
          </div>

          <p className="mt-1 text-[11px] text-[#918b99]">
            Manage all companies connected to your platform.
          </p>
        </div>

        <button
          onClick={onAddCompany}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#5420d8] px-5 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5]"
        >
          <Plus
            className="h-3.5 w-3.5"
            strokeWidth={2}
          />
          Add Company
        </button>
      </div>

      {/* STATS */}

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={
            <Building2
              className="h-[17px] w-[17px]"
              strokeWidth={1.7}
            />
          }
          label="Total Companies"
          value={stats.total}
        />

        <StatCard
          icon={
            <CheckCircle2
              className="h-[17px] w-[17px]"
              strokeWidth={1.7}
            />
          }
          label="Active"
          value={stats.active}
        />

        <StatCard
          icon={
            <XCircle
              className="h-[17px] w-[17px]"
              strokeWidth={1.7}
            />
          }
          label="Inactive"
          value={stats.inactive}
        />
      </div>

      {/* FILTERS */}

      <section className="mb-5 rounded-[20px] border border-[#ebe7f2] bg-white p-4 shadow-[0_5px_24px_rgba(35,20,70,0.04)]">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
              strokeWidth={1.8}
            />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search company name or code..."
              className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-11 pr-4 text-[10px] font-medium text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
            />
          </div>

          <div className="relative">
            <Filter
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
              strokeWidth={1.8}
            />

            <select
              value={typeId}
              onChange={(e) =>
                setTypeId(e.target.value)
              }
              disabled={loadingTypes}
              className="h-11 min-w-[220px] appearance-none rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-9 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)] disabled:cursor-not-allowed disabled:bg-[#faf9fc] disabled:text-[#aaa5b1]"
            >
              <option value="">
                All company types
              </option>

              {companyTypes.map((type) => (
                <option
                  key={type.id}
                  value={type.id}
                >
                  {type.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={status}
            onChange={(e) =>
              setStatus(e.target.value)
            }
            className="h-11 min-w-[160px] rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
          >
            <option value="all">
              All status
            </option>

            <option value="active">
              Active
            </option>

            <option value="inactive">
              Inactive
            </option>
          </select>
        </div>
      </section>

      {/* ERROR */}

      {error && (
        <div className="mb-5 rounded-[13px] border border-[#f0d2d7] bg-[#fff5f6] px-4 py-3 text-[10px] font-medium text-[#d94b5b]">
          {error}
        </div>
      )}

      {/* TABLE */}

      <section className="overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_5px_24px_rgba(35,20,70,0.04)]">
        <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1] lg:grid">
          <span>Company</span>
          <span>Type</span>
          <span>Users</span>
          <span>Status</span>
          <span />
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <div className="flex items-center gap-3 text-[10px] font-medium text-[#918b99]">
              <Loader2
                className="h-4 w-4 animate-spin text-[#5420d8]"
                strokeWidth={1.8}
              />
              Loading companies...
            </div>
          </div>
        ) : companies.length === 0 ? (
          <EmptyState
            hasFilters={
              !!search ||
              !!typeId ||
              status !== "all"
            }
            onAdd={onAddCompany}
          />
        ) : (
          <div className="divide-y divide-[#f0edf5]">
            {companies.map((company) => {
              const selected =
                selectedCompanyId ===
                company.id;

              return (
                <button
                  key={company.id}
                  type="button"
                  onClick={() =>
                    onOpenCompany(
                      company.id
                    )
                  }
                  className={`group block w-full text-left transition-all duration-200 ${
                    selected
                      ? "bg-[#f7f4ff]"
                      : "hover:bg-[#fcfbfd]"
                  }`}
                >
                  <div className="grid gap-4 px-6 py-4.5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">
                    {/* COMPANY */}

                    <div className="flex items-center gap-3.5">
                      {company.logo ? (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#ebe7f2] bg-white">
                          <img
                            src={company.logo}
                            alt={company.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#f1edff] text-[#5420d8]">
                          <Building2
                            className="h-[18px] w-[18px]"
                            strokeWidth={1.7}
                          />
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-bold text-[#302b38]">
                          {company.name}
                        </p>

                        <p className="mt-1 text-[9px] text-[#aaa5b1]">
                          {company.code}
                        </p>
                      </div>
                    </div>

                    {/* TYPE */}

                    <div>
                      <span className="inline-flex rounded-full border border-[#e7e1f0] bg-[#f7f4ff] px-2.5 py-1.5 text-[8px] font-semibold text-[#635b72]">
                        {company.type.name}
                      </span>
                    </div>

                    {/* USERS */}

                    <div className="flex items-center gap-2 text-[10px] font-medium text-[#635b72]">
                      <Users
                        className="h-3.5 w-3.5 text-[#aaa5b1]"
                        strokeWidth={1.7}
                      />
                      {company._count.users}
                    </div>

                    {/* STATUS */}

                    <div>
                      {company.isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eafaf2] px-2.5 py-1 text-[8px] font-bold text-[#319d6d]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#43c889] shadow-[0_0_7px_rgba(67,200,137,0.35)]" />
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1eff4] px-2.5 py-1 text-[8px] font-bold text-[#918b99]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#aaa5b1]" />
                          Inactive
                        </span>
                      )}
                    </div>

                    {/* ARROW */}

                    <div className="flex justify-end">
                      <ChevronRight
                        className={`h-4 w-4 transition-all duration-200 ${
                          selected
                            ? "translate-x-1 text-[#5420d8]"
                            : "text-[#d1cbd8] group-hover:translate-x-1 group-hover:text-[#5420d8]"
                        }`}
                        strokeWidth={1.8}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
