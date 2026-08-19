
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
//   CompanyStats,
// } from "./company";

// import {
//   EmptyState,
//   StatCard,
// } from "./company-ui";

// type Props = {
//   companies: Company[];
//   companyTypes: CompanyType[];
//   stats: CompanyStats;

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

//       <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
//         <div>
//           <p className="mb-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
//             Management
//           </p>

//           <div className="flex items-center gap-3">
//             <div className="flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8] shadow-[0_3px_12px_rgba(84,32,216,0.08)]">
//               <Building2
//                 className="h-[20px] w-[20px]"
//                 strokeWidth={1.7}
//               />
//             </div>

//             <h1 className="text-[28px] font-bold tracking-[-0.045em] text-[#17141f]">
//               Companies
//             </h1>
//           </div>

//           <p className="mt-1 text-[11px] text-[#918b99]">
//             Manage all companies connected to your platform.
//           </p>
//         </div>

//         <button
//           onClick={onAddCompany}
//           className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#5420d8] px-5 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5]"
//         >
//           <Plus
//             className="h-3.5 w-3.5"
//             strokeWidth={2}
//           />
//           Add Company
//         </button>


//       </div>

//       {/* STATS */}

//       <div className="mb-5 grid gap-4 sm:grid-cols-3">
//         <StatCard
//           icon={
//             <Building2
//               className="h-[17px] w-[17px]"
//               strokeWidth={1.7}
//             />
//           }
//           label="Total Companies"
//           value={stats.total}
//         />

//         <StatCard
//           icon={
//             <CheckCircle2
//               className="h-[17px] w-[17px]"
//               strokeWidth={1.7}
//             />
//           }
//           label="Active"
//           value={stats.active}
//         />

//         <StatCard
//           icon={
//             <XCircle
//               className="h-[17px] w-[17px]"
//               strokeWidth={1.7}
//             />
//           }
//           label="Inactive"
//           value={stats.inactive}
//         />
//       </div>

//       {/* FILTERS */}

//       <section className="mb-5 rounded-[20px] border border-[#ebe7f2] bg-white p-4 shadow-[0_5px_24px_rgba(35,20,70,0.04)]">
//         <div className="flex flex-col gap-3 lg:flex-row">
//           <div className="relative flex-1">
//             <Search
//               className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
//               strokeWidth={1.8}
//             />

//             <input
//               value={search}
//               onChange={(e) =>
//                 setSearch(e.target.value)
//               }
//               placeholder="Search company name or code..."
//               className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-11 pr-4 text-[10px] font-medium text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
//             />
//           </div>

//           <div className="relative">
//             <Filter
//               className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
//               strokeWidth={1.8}
//             />

//             <select
//               value={typeId}
//               onChange={(e) =>
//                 setTypeId(e.target.value)
//               }
//               disabled={loadingTypes}
//               className="h-11 min-w-[220px] appearance-none rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-9 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)] disabled:cursor-not-allowed disabled:bg-[#faf9fc] disabled:text-[#aaa5b1]"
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
//             className="h-11 min-w-[160px] rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] font-medium text-[#514a5d] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:shadow-[0_0_0_3px_rgba(84,32,216,0.08)]"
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
//         <div className="mb-5 rounded-[13px] border border-[#f0d2d7] bg-[#fff5f6] px-4 py-3 text-[10px] font-medium text-[#d94b5b]">
//           {error}
//         </div>
//       )}

//       {/* TABLE */}

//       <section className="overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_5px_24px_rgba(35,20,70,0.04)]">
//         <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-[#ebe7f2] bg-[#faf9fc] px-6 py-3.5 text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1] lg:grid">
//           <span>Company</span>
//           <span>Type</span>
//           <span>Users</span>
//           <span>Status</span>
//           <span />
//         </div>

//         {loading ? (
//           <div className="flex min-h-[300px] items-center justify-center">
//             <div className="flex items-center gap-3 text-[10px] font-medium text-[#918b99]">
//               <Loader2
//                 className="h-4 w-4 animate-spin text-[#5420d8]"
//                 strokeWidth={1.8}
//               />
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
//           <div className="divide-y divide-[#f0edf5]">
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
//                   className={`group block w-full text-left transition-all duration-200 ${
//                     selected
//                       ? "bg-[#f7f4ff]"
//                       : "hover:bg-[#fcfbfd]"
//                   }`}
//                 >
//                   <div className="grid gap-4 px-6 py-4.5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">
//                     {/* COMPANY */}

//                     <div className="flex items-center gap-3.5">
//                       {company.logo ? (
//                         <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[12px] border border-[#ebe7f2] bg-white">
//                           <img
//                             src={company.logo}
//                             alt={company.name}
//                             className="h-full w-full object-contain"
//                           />
//                         </div>
//                       ) : (
//                         <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#f1edff] text-[#5420d8]">
//                           <Building2
//                             className="h-[18px] w-[18px]"
//                             strokeWidth={1.7}
//                           />
//                         </div>
//                       )}

//                       <div className="min-w-0">
//                         <p className="truncate text-[10px] font-bold text-[#302b38]">
//                           {company.name}
//                         </p>

//                         <p className="mt-1 text-[9px] text-[#aaa5b1]">
//                           {company.code}
//                         </p>
//                       </div>
//                     </div>

//                     {/* TYPE */}

//                     <div>
//                       <span className="inline-flex rounded-full border border-[#e7e1f0] bg-[#f7f4ff] px-2.5 py-1.5 text-[8px] font-semibold text-[#635b72]">
//                         {company.type.name}
//                       </span>
//                     </div>

//                     {/* USERS */}

//                     <div className="flex items-center gap-2 text-[10px] font-medium text-[#635b72]">
//                       <Users
//                         className="h-3.5 w-3.5 text-[#aaa5b1]"
//                         strokeWidth={1.7}
//                       />
//                       {company._count.users}
//                     </div>

//                     {/* STATUS */}

//                     <div>
//                       {company.isActive ? (
//                         <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eafaf2] px-2.5 py-1 text-[8px] font-bold text-[#319d6d]">
//                           <span className="h-1.5 w-1.5 rounded-full bg-[#43c889] shadow-[0_0_7px_rgba(67,200,137,0.35)]" />
//                           Active
//                         </span>
//                       ) : (
//                         <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1eff4] px-2.5 py-1 text-[8px] font-bold text-[#918b99]">
//                           <span className="h-1.5 w-1.5 rounded-full bg-[#aaa5b1]" />
//                           Inactive
//                         </span>
//                       )}
//                     </div>

//                     {/* ARROW */}

//                     <div className="flex justify-end">
//                       <ChevronRight
//                         className={`h-4 w-4 transition-all duration-200 ${
//                           selected
//                             ? "translate-x-1 text-[#5420d8]"
//                             : "text-[#d1cbd8] group-hover:translate-x-1 group-hover:text-[#5420d8]"
//                         }`}
//                         strokeWidth={1.8}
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
  Activity,
  Building2,
  ChevronRight,
  CircleAlert,
  Filter,
  Loader2,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";

import type {
  Company,
  CompanyStats,
  CompanyType,
} from "./company";

type Props = {
  companies: Company[];
  companyTypes: CompanyType[];
  stats: CompanyStats;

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

  onOpenCompany: (companyId: string) => void;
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
  const hasFilters =
    Boolean(search.trim()) ||
    Boolean(typeId) ||
    status !== "all";

  function clearFilters() {
    setSearch("");
    setTypeId("");
    setStatus("all");
  }

  return (
    <div className="px-5 py-7 sm:px-8 lg:px-10">
      {/* HEADER */}

      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#5420d8]">
            Administration
          </p>

          <h1 className="mt-1.5 text-[25px] font-bold tracking-[-0.045em] text-[#191621]">
            Companies
          </h1>

          <p className="mt-1.5 max-w-[600px] text-[10px] leading-5 text-[#918b99]">
            Manage organizations, company administrators, access status and
            company information from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddCompany}
          className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#5420d8] px-5 text-[10px] font-bold text-white shadow-[0_10px_28px_rgba(84,32,216,0.22)] transition hover:-translate-y-0.5 hover:bg-[#4318b7]"
        >
          <Plus className="h-4 w-4" strokeWidth={2} />
          Add Company
        </button>
      </div>

      {/* STATS */}

      <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          icon={<Building2 className="h-4 w-4" />}
          label="Total Companies"
          value={stats.total}
          description="All registered companies"
        />

        <StatCard
          icon={<Activity className="h-4 w-4" />}
          label="Active"
          value={stats.active}
          description="Currently operational"
          positive
        />

        <StatCard
          icon={<CircleAlert className="h-4 w-4" />}
          label="Inactive"
          value={stats.inactive}
          description="Currently disabled"
        />
      </div>

      {/* TOOLBAR */}

      <div className="mt-6 rounded-[20px] border border-[#ebe7f2] bg-white p-3 shadow-[0_7px_30px_rgba(35,20,70,0.035)]">
        <div className="flex flex-col gap-3 lg:flex-row">
          {/* SEARCH */}

          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa3b0]" />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search company name, code, email..."
              className="h-11 w-full rounded-[13px] border border-transparent bg-[#f8f6fa] pl-10 pr-10 text-[10px] text-[#27222f] outline-none transition placeholder:text-[#aaa3b0] focus:border-[#ded3f8] focus:bg-white"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#aaa3b0] hover:text-[#5420d8]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* TYPE */}

          <div className="relative lg:w-[190px]">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa3b0]" />

            <select
              value={typeId}
              disabled={loadingTypes}
              onChange={(event) =>
                setTypeId(event.target.value)
              }
              className="h-11 w-full appearance-none rounded-[13px] border border-transparent bg-[#f8f6fa] pl-9 pr-3 text-[10px] text-[#514a5d] outline-none focus:border-[#ded3f8] focus:bg-white"
            >
              <option value="">
                {loadingTypes
                  ? "Loading types..."
                  : "All company types"}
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

          {/* STATUS */}

          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value)
            }
            className="h-11 rounded-[13px] border border-transparent bg-[#f8f6fa] px-3 text-[10px] text-[#514a5d] outline-none focus:border-[#ded3f8] focus:bg-white lg:w-[145px]"
          >
            <option value="all">All status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {hasFilters && (
          <div className="mt-2 flex items-center justify-between border-t border-[#f0edf4] px-1 pt-2">
            <p className="text-[9px] text-[#918b99]">
              Filters are active
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="text-[9px] font-bold text-[#5420d8] hover:text-[#4318b7]"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* ERROR */}

      {error && (
        <div className="mt-5 rounded-[16px] border border-[#f0d2d7] bg-[#fff5f6] p-4">
          <div className="flex items-start gap-3">
            <CircleAlert className="h-4 w-4 shrink-0 text-[#d94b5b]" />

            <div>
              <p className="text-[10px] font-bold text-[#c94152]">
                Unable to load companies
              </p>

              <p className="mt-1 text-[9px] leading-5 text-[#a85b65]">
                {error}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LIST */}

      <div className="mt-5">
        {loading ? (
          <LoadingState />
        ) : companies.length === 0 ? (
          <EmptyState
            hasFilters={hasFilters}
            onClear={clearFilters}
            onAddCompany={onAddCompany}
          />
        ) : (
          <div className="grid gap-3">
            {companies.map((company) => (
              <CompanyRow
                key={company.id}
                company={company}
                selected={
                  selectedCompanyId === company.id
                }
                onClick={() =>
                  onOpenCompany(company.id)
                }
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   STAT CARD
========================================================= */

function StatCard({
  icon,
  label,
  value,
  description,
  positive = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
  positive?: boolean;
}) {
  return (
    <div className="rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-[0_7px_30px_rgba(35,20,70,0.035)]">
      <div className="flex items-start justify-between">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-[13px] ${
            positive
              ? "bg-[#eafaf2] text-[#319d6d]"
              : "bg-[#f0eaff] text-[#5420d8]"
          }`}
        >
          {icon}
        </div>

        <span
          className={`rounded-full px-2 py-1 text-[8px] font-bold ${
            positive
              ? "bg-[#eafaf2] text-[#319d6d]"
              : "bg-[#f5f2f8] text-[#81798c]"
          }`}
        >
          {positive ? "Healthy" : "Overview"}
        </span>
      </div>

      <p className="mt-5 text-[9px] font-bold uppercase tracking-[0.1em] text-[#918b99]">
        {label}
      </p>

      <p className="mt-1 text-[25px] font-bold tracking-[-0.04em] text-[#191621]">
        {value}
      </p>

      <p className="mt-1 text-[9px] text-[#aaa3b0]">
        {description}
      </p>
    </div>
  );
}

/* =========================================================
   COMPANY ROW
========================================================= */

function CompanyRow({
  company,
  selected,
  onClick,
}: {
  company: Company;
  selected: boolean;
  onClick: () => void;
}) {
  const userCount =
    typeof company._count?.users === "number"
      ? company._count.users
      : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full rounded-[20px] border bg-white p-4 text-left shadow-[0_5px_25px_rgba(35,20,70,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_35px_rgba(35,20,70,0.07)] ${
        selected
          ? "border-[#cfc0f5] ring-2 ring-[#eee8ff]"
          : "border-[#ebe7f2]"
      }`}
    >
      <div className="flex items-center gap-4">
        {/* LOGO */}

        {company.logo ? (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-[#ebe7f2] bg-[#faf9fc]">
            <img
              src={company.logo}
              alt={company.name}
              className="h-full w-full object-contain"
            />
          </div>
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[16px] bg-[#f0eaff] text-[#5420d8]">
            <Building2
              className="h-6 w-6"
              strokeWidth={1.6}
            />
          </div>
        )}

        {/* INFORMATION */}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-[12px] font-bold text-[#29232f] sm:text-[13px]">
              {company.name}
            </h3>

            <span
              className={`rounded-full px-2 py-1 text-[7px] font-bold ${
                company.isActive
                  ? "bg-[#eafaf2] text-[#319d6d]"
                  : "bg-[#f2eff4] text-[#918b99]"
              }`}
            >
              {company.isActive
                ? "ACTIVE"
                : "INACTIVE"}
            </span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2">
            <span className="text-[9px] font-semibold text-[#5b5365]">
              {company.code}
            </span>

            <span className="text-[#d2ccd8]">
              •
            </span>

            <span className="text-[9px] text-[#918b99]">
              {company.type?.name ||
                "Unknown Type"}
            </span>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3">
            {company.email && (
              <span className="hidden text-[8px] text-[#aaa3b0] sm:block">
                {company.email}
              </span>
            )}

            {company.city && (
              <span className="text-[8px] text-[#aaa3b0]">
                {company.city}
              </span>
            )}
          </div>
        </div>

        {/* USERS */}

        <div className="hidden items-center gap-2 rounded-full bg-[#f8f6fb] px-3 py-2 sm:flex">
          <Users
            className="h-3.5 w-3.5 text-[#8a7ca4]"
            strokeWidth={1.7}
          />

          <span className="text-[9px] font-bold text-[#5d5568]">
            {userCount}
          </span>
        </div>

        {/* ARROW */}

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4fb] text-[#8c8494] transition group-hover:bg-[#eee8ff] group-hover:text-[#5420d8]">
          <ChevronRight
            className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
            strokeWidth={1.8}
          />
        </div>
      </div>
    </button>
  );
}

/* =========================================================
   LOADING
========================================================= */

function LoadingState() {
  return (
    <div className="flex min-h-[300px] items-center justify-center rounded-[22px] border border-[#ebe7f2] bg-white">
      <div className="flex flex-col items-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#5420d8]" />

        <p className="mt-3 text-[10px] font-medium text-[#918b99]">
          Loading companies...
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   EMPTY
========================================================= */

function EmptyState({
  hasFilters,
  onClear,
  onAddCompany,
}: {
  hasFilters: boolean;
  onClear: () => void;
  onAddCompany: () => void;
}) {
  return (
    <div className="flex min-h-[330px] items-center justify-center rounded-[22px] border border-dashed border-[#ddd7e5] bg-white px-6">
      <div className="max-w-[350px] text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] bg-[#f1edff] text-[#5420d8]">
          <Building2
            className="h-6 w-6"
            strokeWidth={1.6}
          />
        </div>

        <h3 className="mt-5 text-[13px] font-bold text-[#302b38]">
          {hasFilters
            ? "No companies found"
            : "No companies yet"}
        </h3>

        <p className="mt-2 text-[9px] leading-5 text-[#918b99]">
          {hasFilters
            ? "Try changing your search or filters to find a company."
            : "Create your first company to start managing organizations and administrators."}
        </p>

        <div className="mt-5 flex justify-center gap-2">
          {hasFilters ? (
            <button
              type="button"
              onClick={onClear}
              className="h-9 rounded-full border border-[#e5dfeb] px-4 text-[9px] font-bold text-[#665e70] hover:bg-[#f8f5fa]"
            >
              Clear Filters
            </button>
          ) : null}

          <button
            type="button"
            onClick={onAddCompany}
            className="flex h-9 items-center gap-2 rounded-full bg-[#5420d8] px-4 text-[9px] font-bold text-white hover:bg-[#4318b7]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Company
          </button>
        </div>
      </div>
    </div>
  );
}