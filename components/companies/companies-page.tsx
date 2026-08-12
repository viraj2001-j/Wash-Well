
// "use client";

// import { useEffect, useState } from "react";
// import {
//   Building2,
//   CheckCircle2,
//   ChevronRight,
//   Filter,
//   Loader2,
//   Mail,
//   MapPin,
//   Pencil,
//   Phone,
//   Plus,
//   Search,
//   ShieldCheck,
//   UserRound,
//   Users,
//   X,
//   XCircle,
//   Power,
// } from "lucide-react";
// import { useRouter } from "next/navigation";

// /* =========================================================
//    TYPES
// ========================================================= */

// type CompanyType = {
//   id: string;
//   name: string;
//   code: string;
// };

// type Company = {
//   id: string;
//   name: string;
//   code: string;
//   logo: string | null;
//   email: string | null;
//   phone: string | null;
//   city: string | null;
//   country: string;
//   isActive: boolean;
//   createdAt: string;

//   type: CompanyType;

//   _count: {
//     users: number;
//   };
// };

// type CompanyUser = {
//   id: string;
//   role: string;
//   isActive: boolean;
//   createdAt: string;

//   user: {
//     id: string;
//     name: string | null;
//     email: string;
//   };
// };

// type CompanyDetails = Company & {
//   address: string | null;

//   type: CompanyType & {
//     description?: string | null;
//   };

//   users: CompanyUser[];
// };

// type Stats = {
//   total: number;
//   active: number;
//   inactive: number;
// };

// type ToastType = "success" | "error";

// /* =========================================================
//    MAIN PAGE
// ========================================================= */

// export default function CompaniesPage() {
//   const router = useRouter();

//   /* -------------------------------------------------------
//      Modal state
//   ------------------------------------------------------- */

//   const [showEdit, setShowEdit] =
//     useState(false);

//   const [showStatusConfirm, setShowStatusConfirm] =
//     useState(false);

//   const [saving, setSaving] =
//     useState(false);

//   const [changingStatus, setChangingStatus] =
//     useState(false);

//   /* -------------------------------------------------------
//      Toast
//   ------------------------------------------------------- */

//   const [toast, setToast] = useState<{
//     type: ToastType;
//     message: string;
//   } | null>(null);

//   /* -------------------------------------------------------
//      Companies
//   ------------------------------------------------------- */

//   const [companies, setCompanies] =
//     useState<Company[]>([]);

//   const [companyTypes, setCompanyTypes] =
//     useState<CompanyType[]>([]);

//   const [stats, setStats] =
//     useState<Stats>({
//       total: 0,
//       active: 0,
//       inactive: 0,
//     });

//   /* -------------------------------------------------------
//      Filters
//   ------------------------------------------------------- */

//   const [search, setSearch] =
//     useState("");

//   const [typeId, setTypeId] =
//     useState("");

//   const [status, setStatus] =
//     useState("all");

//   const [loading, setLoading] =
//     useState(true);

//   const [loadingTypes, setLoadingTypes] =
//     useState(true);

//   const [error, setError] =
//     useState("");

//   /* -------------------------------------------------------
//      Selected company
//   ------------------------------------------------------- */

//   const [selectedCompanyId, setSelectedCompanyId] =
//     useState<string | null>(null);

//   const [selectedCompany, setSelectedCompany] =
//     useState<CompanyDetails | null>(null);

//   const [loadingDetails, setLoadingDetails] =
//     useState(false);

//   const [detailsError, setDetailsError] =
//     useState("");

//   /* =======================================================
//      TOAST
//   ======================================================= */

//   function showToast(
//     type: ToastType,
//     message: string
//   ) {
//     setToast({
//       type,
//       message,
//     });
//   }

//   /* =======================================================
//      LOAD COMPANY TYPES
//   ======================================================= */

//   useEffect(() => {
//     async function loadTypes() {
//       try {
//         setLoadingTypes(true);

//         const response = await fetch(
//           "/api/company-types",
//           {
//             method: "GET",
//             cache: "no-store",
//           }
//         );

//         const text =
//           await response.text();

//         let data: any = null;

//         if (text) {
//           try {
//             data = JSON.parse(text);
//           } catch {
//             throw new Error(
//               "Invalid response from company types API"
//             );
//           }
//         }

//         if (!response.ok) {
//           throw new Error(
//             data?.message ||
//               "Failed to load company types"
//           );
//         }

//         setCompanyTypes(
//           data?.companyTypes || []
//         );
//       } catch (error) {
//         console.error(
//           "LOAD COMPANY TYPES ERROR:",
//           error
//         );

//         showToast(
//           "error",
//           error instanceof Error
//             ? error.message
//             : "Failed to load company types"
//         );
//       } finally {
//         setLoadingTypes(false);
//       }
//     }

//     loadTypes();
//   }, []);

//   /* =======================================================
//      LOAD COMPANIES
//   ======================================================= */

//   useEffect(() => {
//     const timer = setTimeout(() => {
//       loadCompanies();
//     }, 250);

//     return () =>
//       clearTimeout(timer);
//   }, [search, typeId, status]);

//   async function loadCompanies() {
//     try {
//       setLoading(true);
//       setError("");

//       const params =
//         new URLSearchParams();

//       if (search.trim()) {
//         params.set(
//           "search",
//           search.trim()
//         );
//       }

//       if (typeId) {
//         params.set(
//           "typeId",
//           typeId
//         );
//       }

//       if (status !== "all") {
//         params.set(
//           "status",
//           status
//         );
//       }

//       const response = await fetch(
//         `/api/companies?${params.toString()}`,
//         {
//           method: "GET",
//           cache: "no-store",
//         }
//       );

//       const text =
//         await response.text();

//       let data: any = null;

//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch {
//           console.error(
//             "INVALID COMPANIES RESPONSE:",
//             text
//           );

//           throw new Error(
//             `Invalid server response (${response.status})`
//           );
//         }
//       }

//       if (!response.ok) {
//         throw new Error(
//           data?.message ||
//             `Failed to load companies (${response.status})`
//         );
//       }

//       if (!data) {
//         throw new Error(
//           "Empty response from companies API"
//         );
//       }

//       setCompanies(
//         data.companies || []
//       );

//       setStats(
//         data.stats || {
//           total: 0,
//           active: 0,
//           inactive: 0,
//         }
//       );
//     } catch (error) {
//       console.error(
//         "LOAD COMPANIES ERROR:",
//         error
//       );

//       setError(
//         error instanceof Error
//           ? error.message
//           : "Failed to load companies"
//       );
//     } finally {
//       setLoading(false);
//     }
//   }

//   /* =======================================================
//      OPEN COMPANY DRAWER
//   ======================================================= */

//   async function openCompany(
//     companyId: string
//   ) {
//     setSelectedCompanyId(
//       companyId
//     );

//     setSelectedCompany(null);
//     setDetailsError("");
//     setLoadingDetails(true);

//     try {
//       const response = await fetch(
//         `/api/companies/${companyId}`,
//         {
//           method: "GET",
//           cache: "no-store",
//         }
//       );

//       const text =
//         await response.text();

//       let data: any = null;

//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch {
//           throw new Error(
//             "Invalid response from company API"
//           );
//         }
//       }

//       if (!response.ok) {
//         throw new Error(
//           data?.message ||
//             "Failed to load company"
//         );
//       }

//       if (!data?.company) {
//         throw new Error(
//           "Company information was not returned"
//         );
//       }

//       setSelectedCompany(
//         data.company
//       );
//     } catch (error) {
//       console.error(
//         "OPEN COMPANY ERROR:",
//         error
//       );

//       setDetailsError(
//         error instanceof Error
//           ? error.message
//           : "Failed to load company"
//       );
//     } finally {
//       setLoadingDetails(false);
//     }
//   }

//   /* =======================================================
//      UPDATE COMPANY
//   ======================================================= */

//   async function handleUpdateCompany(
//     formData: FormData
//   ) {
//     if (!selectedCompany) {
//       return;
//     }

//     try {
//       setSaving(true);

//       const response = await fetch(
//         `/api/companies/${selectedCompany.id}`,
//         {
//           method: "PATCH",
//           body: formData,
//         }
//       );

//       const text =
//         await response.text();

//       let data: any = null;

//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch {
//           throw new Error(
//             "Invalid response from update API"
//           );
//         }
//       }

//       if (!response.ok) {
//         throw new Error(
//           data?.message ||
//             "Failed to update company"
//         );
//       }

//       if (!data?.company) {
//         throw new Error(
//           "Updated company was not returned"
//         );
//       }

//       setSelectedCompany(
//         data.company
//       );

//       setShowEdit(false);

//       showToast(
//         "success",
//         "Company updated successfully."
//       );

//       await loadCompanies();
//     } catch (error) {
//       console.error(
//         "UPDATE COMPANY ERROR:",
//         error
//       );

//       showToast(
//         "error",
//         error instanceof Error
//           ? error.message
//           : "Failed to update company"
//       );
//     } finally {
//       setSaving(false);
//     }
//   }

//   /* =======================================================
//      ACTIVATE / DEACTIVATE COMPANY
//   ======================================================= */

//   async function handleChangeStatus() {
//     if (!selectedCompany) {
//       return;
//     }

//     try {
//       setChangingStatus(true);

//       const newStatus =
//         !selectedCompany.isActive;

//       const formData =
//         new FormData();

//       formData.append(
//         "isActive",
//         String(newStatus)
//       );

//       const response = await fetch(
//         `/api/companies/${selectedCompany.id}`,
//         {
//           method: "PATCH",
//           body: formData,
//         }
//       );

//       const text =
//         await response.text();

//       let data: any = null;

//       if (text) {
//         try {
//           data = JSON.parse(text);
//         } catch {
//           throw new Error(
//             "Invalid response from status update API"
//           );
//         }
//       }

//       if (!response.ok) {
//         throw new Error(
//           data?.message ||
//             "Failed to change company status"
//         );
//       }

//       if (!data?.company) {
//         throw new Error(
//           "Updated company was not returned"
//         );
//       }

//       const wasActive =
//         selectedCompany.isActive;

//       setSelectedCompany(
//         data.company
//       );

//       setShowStatusConfirm(false);

//       showToast(
//         "success",
//         wasActive
//           ? `${selectedCompany.name} has been deactivated.`
//           : `${selectedCompany.name} has been activated.`
//       );

//       await loadCompanies();
//     } catch (error) {
//       console.error(
//         "CHANGE COMPANY STATUS ERROR:",
//         error
//       );

//       showToast(
//         "error",
//         error instanceof Error
//           ? error.message
//           : "Failed to change company status"
//       );
//     } finally {
//       setChangingStatus(false);
//     }
//   }

//   /* =======================================================
//      CLOSE DRAWER
//   ======================================================= */

//   function closeDrawer() {
//     if (
//       showEdit ||
//       showStatusConfirm
//     ) {
//       return;
//     }

//     setSelectedCompanyId(null);
//     setSelectedCompany(null);
//     setDetailsError("");
//   }

//   /* =======================================================
//      RENDER
//   ======================================================= */

//   return (
//     <main className="min-h-screen bg-[#f7f7f5] px-6 py-8">

//       <div className="mx-auto max-w-7xl">

//         {/* =================================================
//             PAGE HEADER
//         ================================================== */}

//         <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">

//           <div>

//             <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-950 text-white">
//               <Building2 className="h-5 w-5" />
//             </div>

//             <h1 className="text-3xl font-semibold tracking-tight text-gray-950">
//               Companies
//             </h1>

//             <p className="mt-1 text-sm text-gray-500">
//               Manage all companies connected to your platform.
//             </p>

//           </div>

//           <button
//             onClick={() =>
//               router.push(
//                 "/admin/companies/new"
//               )
//             }
//             className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gray-950 px-5 text-sm font-medium text-white shadow-sm transition hover:bg-black"
//           >
//             <Plus className="h-4 w-4" />
//             Add Company
//           </button>

//         </div>

//         {/* =================================================
//             STAT CARDS
//         ================================================== */}

//         <div className="mb-6 grid gap-4 sm:grid-cols-3">

//           <StatCard
//             icon={
//               <Building2 className="h-5 w-5" />
//             }
//             label="Total Companies"
//             value={stats.total}
//           />

//           <StatCard
//             icon={
//               <CheckCircle2 className="h-5 w-5" />
//             }
//             label="Active"
//             value={stats.active}
//           />

//           <StatCard
//             icon={
//               <XCircle className="h-5 w-5" />
//             }
//             label="Inactive"
//             value={stats.inactive}
//           />

//         </div>

//         {/* =================================================
//             FILTERS
//         ================================================== */}

//         <section className="mb-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">

//           <div className="flex flex-col gap-3 lg:flex-row">

//             {/* Search */}

//             <div className="relative flex-1">

//               <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//               <input
//                 value={search}
//                 onChange={(e) =>
//                   setSearch(
//                     e.target.value
//                   )
//                 }
//                 placeholder="Search company name or code..."
//                 className="h-11 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-gray-900 focus:bg-white focus:ring-4 focus:ring-gray-900/5"
//               />

//             </div>

//             {/* Company Type */}

//             <div className="relative">

//               <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

//               <select
//                 value={typeId}
//                 onChange={(e) =>
//                   setTypeId(
//                     e.target.value
//                   )
//                 }
//                 disabled={loadingTypes}
//                 className="h-11 min-w-[220px] appearance-none rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-9 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//               >

//                 <option value="">
//                   All company types
//                 </option>

//                 {companyTypes.map(
//                   (type) => (
//                     <option
//                       key={type.id}
//                       value={type.id}
//                     >
//                       {type.name}
//                     </option>
//                   )
//                 )}

//               </select>

//             </div>

//             {/* Status */}

//             <select
//               value={status}
//               onChange={(e) =>
//                 setStatus(
//                   e.target.value
//                 )
//               }
//               className="h-11 min-w-[160px] rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-gray-900 focus:bg-white"
//             >

//               <option value="all">
//                 All status
//               </option>

//               <option value="active">
//                 Active
//               </option>

//               <option value="inactive">
//                 Inactive
//               </option>

//             </select>

//           </div>

//         </section>

//         {/* =================================================
//             ERROR
//         ================================================== */}

//         {error && (
//           <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
//             {error}
//           </div>
//         )}

//         {/* =================================================
//             COMPANY TABLE
//         ================================================== */}

//         <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">

//           <div className="hidden grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] gap-4 border-b border-gray-100 bg-gray-50/70 px-6 py-4 text-xs font-semibold uppercase tracking-wide text-gray-400 lg:grid">

//             <span>Company</span>
//             <span>Type</span>
//             <span>Users</span>
//             <span>Status</span>
//             <span />

//           </div>

//           {loading ? (

//             <div className="flex min-h-[300px] items-center justify-center">

//               <div className="flex items-center gap-3 text-sm text-gray-500">

//                 <Loader2 className="h-5 w-5 animate-spin" />

//                 Loading companies...

//               </div>

//             </div>

//           ) : companies.length === 0 ? (

//             <EmptyState
//               hasFilters={
//                 !!search ||
//                 !!typeId ||
//                 status !== "all"
//               }
//               onAdd={() =>
//                 router.push(
//                   "/admin/companies/new"
//                 )
//               }
//             />

//           ) : (

//             <div className="divide-y divide-gray-100">

//               {companies.map(
//                 (company) => {

//                   const selected =
//                     selectedCompanyId ===
//                     company.id;

//                   return (
//                     <button
//                       key={company.id}
//                       type="button"
//                       onClick={() =>
//                         openCompany(
//                           company.id
//                         )
//                       }
//                       className={`group block w-full text-left transition ${
//                         selected
//                           ? "bg-gray-50"
//                           : "hover:bg-gray-50/70"
//                       }`}
//                     >

//                       <div className="grid gap-4 px-6 py-5 lg:grid-cols-[minmax(260px,1.7fr)_1fr_120px_120px_80px] lg:items-center">

//                         {/* Company */}

//                         <div className="flex items-center gap-4">

//                           {company.logo ? (

//                             <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-200 bg-white">

//                               <img
//                                 src={company.logo}
//                                 alt={company.name}
//                                 className="h-full w-full object-contain"
//                               />

//                             </div>

//                           ) : (

//                             <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gray-950 text-white">

//                               <Building2 className="h-5 w-5" />

//                             </div>

//                           )}

//                           <div className="min-w-0">

//                             <p className="truncate text-sm font-semibold text-gray-950">
//                               {company.name}
//                             </p>

//                             <p className="mt-1 text-xs text-gray-400">
//                               {company.code}
//                             </p>

//                           </div>

//                         </div>

//                         {/* Type */}

//                         <div>

//                           <span className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700">
//                             {company.type.name}
//                           </span>

//                         </div>

//                         {/* Users */}

//                         <div className="flex items-center gap-2 text-sm text-gray-600">

//                           <Users className="h-4 w-4 text-gray-400" />

//                           {company._count.users}

//                         </div>

//                         {/* Status */}

//                         <div>

//                           {company.isActive ? (

//                             <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">

//                               <span className="h-1.5 w-1.5 rounded-full bg-green-500" />

//                               Active

//                             </span>

//                           ) : (

//                             <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">

//                               <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />

//                               Inactive

//                             </span>

//                           )}

//                         </div>

//                         {/* Arrow */}

//                         <div className="flex justify-end">

//                           <ChevronRight
//                             className={`h-5 w-5 transition ${
//                               selected
//                                 ? "translate-x-1 text-gray-700"
//                                 : "text-gray-300 group-hover:translate-x-1 group-hover:text-gray-700"
//                             }`}
//                           />

//                         </div>

//                       </div>

//                     </button>
//                   );
//                 }
//               )}

//             </div>

//           )}

//         </section>

//       </div>

//       {/* ===================================================
//           OVERLAY
//       ==================================================== */}

//       {selectedCompanyId && (
//         <div
//           className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
//           onClick={closeDrawer}
//         />
//       )}

//       {/* ===================================================
//           RIGHT DRAWER
//       ==================================================== */}

//       <aside
//         className={`fixed right-0 top-0 z-50 flex h-screen w-full flex-col border-l border-gray-200 bg-white shadow-2xl transition-transform duration-300 sm:w-[520px] ${
//           selectedCompanyId
//             ? "translate-x-0"
//             : "translate-x-full"
//         }`}
//       >

//         {/* Header */}

//         <div className="flex shrink-0 items-center justify-between border-b border-gray-100 px-6 py-5">

//           <div>

//             <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
//               Company Details
//             </p>

//             <p className="mt-1 text-sm text-gray-500">
//               Complete company information
//             </p>

//           </div>

//           <button
//             onClick={closeDrawer}
//             className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
//           >
//             <X className="h-5 w-5" />
//           </button>

//         </div>

//         {/* Content */}

//         <div className="min-h-0 flex-1 overflow-y-auto">

//           {loadingDetails ? (

//             <div className="flex h-full items-center justify-center">

//               <div className="flex items-center gap-3 text-sm text-gray-500">

//                 <Loader2 className="h-5 w-5 animate-spin" />

//                 Loading company...

//               </div>

//             </div>

//           ) : detailsError ? (

//             <div className="flex h-full items-center justify-center px-8 text-center">

//               <div>

//                 <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">

//                   <XCircle className="h-6 w-6 text-red-500" />

//                 </div>

//                 <h3 className="mt-4 font-semibold text-gray-950">
//                   Unable to load company
//                 </h3>

//                 <p className="mt-2 text-sm text-gray-500">
//                   {detailsError}
//                 </p>

//               </div>

//             </div>

//           ) : selectedCompany ? (

//             <CompanyDrawerContent
//               company={
//                 selectedCompany
//               }
//               onEdit={() =>
//                 setShowEdit(true)
//               }
//               onStatus={() =>
//                 setShowStatusConfirm(
//                   true
//                 )
//               }
//             />

//           ) : null}

//         </div>

//       </aside>

//       {/* ===================================================
//           EDIT MODAL
//       ==================================================== */}

//       {showEdit &&
//         selectedCompany && (
//           <EditCompanyModal
//             company={
//               selectedCompany
//             }
//             companyTypes={
//               companyTypes
//             }
//             saving={saving}
//             onClose={() =>
//               setShowEdit(false)
//             }
//             onSubmit={
//               handleUpdateCompany
//             }
//           />
//         )}

//       {/* ===================================================
//           STATUS CONFIRMATION
//       ==================================================== */}

//       {showStatusConfirm &&
//         selectedCompany && (
//           <StatusConfirmModal
//             company={
//               selectedCompany
//             }
//             changing={
//               changingStatus
//             }
//             onCancel={() =>
//               setShowStatusConfirm(
//                 false
//               )
//             }
//             onConfirm={
//               handleChangeStatus
//             }
//           />
//         )}

//       {/* ===================================================
//           TOAST
//       ==================================================== */}

//       {toast && (
//         <Toast
//           type={toast.type}
//           message={
//             toast.message
//           }
//           onClose={() =>
//             setToast(null)
//           }
//         />
//       )}

//     </main>
//   );
// }

// /* =========================================================
//    COMPANY DRAWER CONTENT
// ========================================================= */

// function CompanyDrawerContent({
//   company,
//   onEdit,
//   onStatus,
// }: {
//   company: CompanyDetails;
//   onEdit: () => void;
//   onStatus: () => void;
// }) {
//   const createdDate =
//     new Intl.DateTimeFormat(
//       "en-US",
//       {
//         dateStyle: "medium",
//       }
//     ).format(
//       new Date(
//         company.createdAt
//       )
//     );

//   return (
//     <div>

//       {/* Identity */}

//       <div className="border-b border-gray-100 px-6 py-7">

//         <div className="flex items-start gap-4">

//           {company.logo ? (

//             <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">

//               <img
//                 src={company.logo}
//                 alt={company.name}
//                 className="h-full w-full object-contain"
//               />

//             </div>

//           ) : (

//             <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gray-950 text-white">

//               <Building2 className="h-8 w-8" />

//             </div>

//           )}

//           <div className="min-w-0 flex-1">

//             <div className="flex flex-wrap items-center gap-2">

//               <h2 className="text-2xl font-semibold tracking-tight text-gray-950">
//                 {company.name}
//               </h2>

//               {company.isActive ? (

//                 <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700">

//                   <span className="h-1.5 w-1.5 rounded-full bg-green-500" />

//                   Active

//                 </span>

//               ) : (

//                 <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-500">

//                   <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />

//                   Inactive

//                 </span>

//               )}

//             </div>

//             <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">

//               <span className="font-medium text-gray-700">
//                 {company.code}
//               </span>

//               <span>•</span>

//               <span>
//                 {company.type.name}
//               </span>

//             </div>

//           </div>

//         </div>

//         {/* Actions */}

//         <div className="mt-6 grid grid-cols-2 gap-3">

//           <button
//             onClick={onEdit}
//             className="flex h-10 items-center justify-center gap-2 rounded-xl bg-gray-950 text-sm font-medium text-white transition hover:bg-black"
//           >
//             <Pencil className="h-4 w-4" />
//             Edit Company
//           </button>

//           <button
//             onClick={onStatus}
//             className={`flex h-10 items-center justify-center gap-2 rounded-xl text-sm font-medium transition ${
//               company.isActive
//                 ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
//                 : "border border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
//             }`}
//           >

//             <Power className="h-4 w-4" />

//             {company.isActive
//               ? "Deactivate"
//               : "Activate"}

//           </button>

//         </div>

//       </div>

//       {/* Contact */}

//       <DrawerSection
//         title="Contact Information"
//         description="Company contact details"
//       >

//         <div className="space-y-5">

//           <DetailItem
//             icon={
//               <Mail className="h-4 w-4" />
//             }
//             label="Email"
//             value={
//               company.email
//             }
//           />

//           <DetailItem
//             icon={
//               <Phone className="h-4 w-4" />
//             }
//             label="Phone"
//             value={
//               company.phone
//             }
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="Address"
//             value={
//               company.address
//             }
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="City"
//             value={
//               company.city
//             }
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="Country"
//             value={
//               company.country
//             }
//           />

//         </div>

//       </DrawerSection>

//       {/* Company information */}

//       <DrawerSection
//         title="Company Information"
//         description="Business and platform information"
//       >

//         <div className="grid grid-cols-2 gap-3">

//           <SmallInfo
//             label="Company Code"
//             value={
//               company.code
//             }
//           />

//           <SmallInfo
//             label="Business Type"
//             value={
//               company.type.name
//             }
//           />

//           <SmallInfo
//             label="Status"
//             value={
//               company.isActive
//                 ? "Active"
//                 : "Inactive"
//             }
//           />

//           <SmallInfo
//             label="Created"
//             value={
//               createdDate
//             }
//           />

//         </div>

//       </DrawerSection>

//       {/* Users */}

//       <DrawerSection
//         title="Company Users"
//         description={`${company.users?.length || 0} assigned users`}
//         right={
//           <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-gray-100 px-2 text-xs font-semibold text-gray-700">
//             {company.users?.length ||
//               0}
//           </div>
//         }
//       >

//         {!company.users ||
//         company.users.length ===
//           0 ? (

//           <div className="rounded-2xl border border-dashed border-gray-200 px-5 py-8 text-center">

//             <UserRound className="mx-auto h-7 w-7 text-gray-300" />

//             <p className="mt-3 text-sm font-medium text-gray-600">
//               No users assigned
//             </p>

//           </div>

//         ) : (

//           <div className="space-y-3">

//             {company.users.map(
//               (companyUser) => (

//                 <div
//                   key={
//                     companyUser.id
//                   }
//                   className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3"
//                 >

//                   <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gray-500 shadow-sm">

//                     <UserRound className="h-4 w-4" />

//                   </div>

//                   <div className="min-w-0 flex-1">

//                     <p className="truncate text-sm font-semibold text-gray-900">
//                       {companyUser
//                         .user
//                         .name ||
//                         "Unnamed User"}
//                     </p>

//                     <p className="truncate text-xs text-gray-500">
//                       {
//                         companyUser
//                           .user
//                           .email
//                       }
//                     </p>

//                   </div>

//                   <div className="text-right">

//                     <span className="block rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-gray-600 shadow-sm">
//                       {
//                         companyUser.role
//                       }
//                     </span>

//                     <span
//                       className={`mt-1 block text-[10px] font-medium ${
//                         companyUser.isActive
//                           ? "text-green-600"
//                           : "text-gray-400"
//                       }`}
//                     >
//                       {companyUser.isActive
//                         ? "Active"
//                         : "Inactive"}
//                     </span>

//                   </div>

//                 </div>

//               )
//             )}

//           </div>

//         )}

//       </DrawerSection>

//       {/* Overview */}

//       <DrawerSection
//         title="Overview"
//         description="Current company statistics"
//       >

//         <div className="grid grid-cols-2 gap-3">

//           <SmallStat
//             icon={
//               <Users className="h-4 w-4" />
//             }
//             label="Users"
//             value={
//               company._count
//                 .users
//             }
//           />

//           <SmallStat
//             icon={
//               <ShieldCheck className="h-4 w-4" />
//             }
//             label="Status"
//             value={
//               company.isActive
//                 ? "Active"
//                 : "Inactive"
//             }
//           />

//         </div>

//       </DrawerSection>

//     </div>
//   );
// }

// /* =========================================================
//    DRAWER SECTION
// ========================================================= */

// function DrawerSection({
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

// function DetailItem({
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
//           {value ||
//             "Not provided"}
//         </p>

//       </div>

//     </div>
//   );
// }

// /* =========================================================
//    SMALL INFO
// ========================================================= */

// function SmallInfo({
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

// function SmallStat({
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
//    STAT CARD
// ========================================================= */

// function StatCard({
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
//    EMPTY STATE
// ========================================================= */

// function EmptyState({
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
//           <Plus className="h-4 w-4" />
//           Add Company
//         </button>
//       )}

//     </div>
//   );
// }

// /* =========================================================
//    EDIT COMPANY MODAL
// ========================================================= */

// function EditCompanyModal({
//   company,
//   companyTypes,
//   saving,
//   onClose,
//   onSubmit,
// }: {
//   company: CompanyDetails;
//   companyTypes: CompanyType[];
//   saving: boolean;
//   onClose: () => void;
//   onSubmit: (
//     formData: FormData
//   ) => void;
// }) {
//   const [name, setName] =
//     useState(company.name);

//   const [code, setCode] =
//     useState(company.code);

//   const [typeId, setTypeId] =
//     useState(company.type.id);

//   const [email, setEmail] =
//     useState(company.email || "");

//   const [phone, setPhone] =
//     useState(company.phone || "");

//   const [address, setAddress] =
//     useState(
//       company.address || ""
//     );

//   const [city, setCity] =
//     useState(company.city || "");

//   const [country, setCountry] =
//     useState(
//       company.country ||
//         "Sri Lanka"
//     );

//   const [isActive, setIsActive] =
//     useState(
//       company.isActive
//     );

//   function handleSubmit(
//     event: React.FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     const formData =
//       new FormData();

//     formData.append(
//       "name",
//       name.trim()
//     );

//     formData.append(
//       "code",
//       code.trim().toUpperCase()
//     );

//     formData.append(
//       "typeId",
//       typeId
//     );

//     formData.append(
//       "email",
//       email.trim()
//     );

//     formData.append(
//       "phone",
//       phone.trim()
//     );

//     formData.append(
//       "address",
//       address.trim()
//     );

//     formData.append(
//       "city",
//       city.trim()
//     );

//     formData.append(
//       "country",
//       country.trim()
//     );

//     formData.append(
//       "isActive",
//       String(isActive)
//     );

//     const fileInput =
//       event.currentTarget.elements.namedItem(
//         "logo"
//       ) as HTMLInputElement | null;

//     if (
//       fileInput?.files?.[0]
//     ) {
//       formData.append(
//         "logo",
//         fileInput.files[0]
//       );
//     }

//     onSubmit(formData);
//   }

//   return (
//     <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

//       <div className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">

//         {/* Header */}

//         <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">

//           <div>

//             <h2 className="text-lg font-semibold text-gray-950">
//               Edit Company
//             </h2>

//             <p className="mt-1 text-xs text-gray-400">
//               Update company information
//             </p>

//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             disabled={saving}
//             className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50"
//           >
//             <X className="h-5 w-5" />
//           </button>

//         </div>

//         {/* Form */}

//         <form
//           onSubmit={
//             handleSubmit
//           }
//           className="max-h-[calc(92vh-145px)] overflow-y-auto"
//         >

//           <div className="grid gap-5 p-6 sm:grid-cols-2">

//             {/* Name */}

//             <FormField
//               label="Company Name"
//               required
//             >
//               <input
//                 value={name}
//                 onChange={(e) =>
//                   setName(
//                     e.target.value
//                   )
//                 }
//                 required
//                 className="input-style"
//               />
//             </FormField>

//             {/* Code */}

//             <FormField
//               label="Company Code"
//               required
//             >
//               <input
//                 value={code}
//                 onChange={(e) =>
//                   setCode(
//                     e.target.value.toUpperCase()
//                   )
//                 }
//                 required
//                 className="input-style"
//               />
//             </FormField>

//             {/* Type */}

//             <FormField
//               label="Company Type"
//               required
//             >
//               <select
//                 value={typeId}
//                 onChange={(e) =>
//                   setTypeId(
//                     e.target.value
//                   )
//                 }
//                 required
//                 className="input-style"
//               >

//                 <option value="">
//                   Select company type
//                 </option>

//                 {companyTypes.map(
//                   (type) => (
//                     <option
//                       key={type.id}
//                       value={type.id}
//                     >
//                       {type.name}
//                     </option>
//                   )
//                 )}

//               </select>
//             </FormField>

//             {/* Status */}

//             <FormField label="Status">

//               <select
//                 value={String(
//                   isActive
//                 )}
//                 onChange={(e) =>
//                   setIsActive(
//                     e.target.value ===
//                       "true"
//                   )
//                 }
//                 className="input-style"
//               >

//                 <option value="true">
//                   Active
//                 </option>

//                 <option value="false">
//                   Inactive
//                 </option>

//               </select>

//             </FormField>

//             {/* Email */}

//             <FormField label="Email">

//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) =>
//                   setEmail(
//                     e.target.value
//                   )
//                 }
//                 className="input-style"
//               />

//             </FormField>

//             {/* Phone */}

//             <FormField label="Phone">

//               <input
//                 value={phone}
//                 onChange={(e) =>
//                   setPhone(
//                     e.target.value
//                   )
//                 }
//                 className="input-style"
//               />

//             </FormField>

//             {/* City */}

//             <FormField label="City">

//               <input
//                 value={city}
//                 onChange={(e) =>
//                   setCity(
//                     e.target.value
//                   )
//                 }
//                 className="input-style"
//               />

//             </FormField>

//             {/* Country */}

//             <FormField label="Country">

//               <input
//                 value={country}
//                 onChange={(e) =>
//                   setCountry(
//                     e.target.value
//                   )
//                 }
//                 className="input-style"
//               />

//             </FormField>

//             {/* Address */}

//             <div className="sm:col-span-2">

//               <FormField label="Address">

//                 <textarea
//                   value={address}
//                   onChange={(e) =>
//                     setAddress(
//                       e.target.value
//                     )
//                   }
//                   rows={3}
//                   className="input-style resize-none"
//                 />

//               </FormField>

//             </div>

//             {/* Logo */}

//             <div className="sm:col-span-2">

//               <FormField label="Company Logo">

//                 <input
//                   type="file"
//                   name="logo"
//                   accept="image/jpeg,image/png,image/webp"
//                   className="block w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-gray-950 file:px-3 file:py-2 file:text-xs file:font-medium file:text-white"
//                 />

//                 <p className="mt-1.5 text-xs text-gray-400">
//                   JPG, PNG or WebP. Maximum 5MB.
//                 </p>

//               </FormField>

//             </div>

//           </div>

//           {/* Footer */}

//           <div className="flex justify-end gap-3 border-t border-gray-100 bg-gray-50/70 px-6 py-4">

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={saving}
//               className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={saving}
//               className="inline-flex min-w-[130px] items-center justify-center gap-2 rounded-xl bg-gray-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
//             >

//               {saving && (
//                 <Loader2 className="h-4 w-4 animate-spin" />
//               )}

//               {saving
//                 ? "Saving..."
//                 : "Save Changes"}

//             </button>

//           </div>

//         </form>

//       </div>

//     </div>
//   );
// }

// /* =========================================================
//    FORM FIELD
// ========================================================= */

// function FormField({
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
//    STATUS CONFIRM MODAL
// ========================================================= */

// function StatusConfirmModal({
//   company,
//   changing,
//   onCancel,
//   onConfirm,
// }: {
//   company: CompanyDetails;
//   changing: boolean;
//   onCancel: () => void;
//   onConfirm: () => void;
// }) {
//   const isDeactivating =
//     company.isActive;

//   return (
//     <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">

//       <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

//         {/* Icon */}

//         <div
//           className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
//             isDeactivating
//               ? "bg-red-50 text-red-600"
//               : "bg-green-50 text-green-600"
//           }`}
//         >

//           <Power className="h-6 w-6" />

//         </div>

//         {/* Content */}

//         <h2 className="mt-5 text-lg font-semibold text-gray-950">

//           {isDeactivating
//             ? "Deactivate company?"
//             : "Activate company?"}

//         </h2>

//         <p className="mt-2 text-sm leading-6 text-gray-500">

//           {isDeactivating
//             ? `Are you sure you want to deactivate ${company.name}? The company and its existing records will be preserved.`
//             : `Are you sure you want to activate ${company.name}? The company will become active again.`}

//         </p>

//         {/* Actions */}

//         <div className="mt-6 flex justify-end gap-3">

//           <button
//             type="button"
//             onClick={onCancel}
//             disabled={changing}
//             className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
//           >
//             Cancel
//           </button>

//           <button
//             type="button"
//             onClick={onConfirm}
//             disabled={changing}
//             className={`inline-flex min-w-[120px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
//               isDeactivating
//                 ? "bg-red-600 hover:bg-red-700"
//                 : "bg-green-600 hover:bg-green-700"
//             }`}
//           >

//             {changing && (
//               <Loader2 className="h-4 w-4 animate-spin" />
//             )}

//             {changing
//               ? "Please wait..."
//               : isDeactivating
//                 ? "Deactivate"
//                 : "Activate"}

//           </button>

//         </div>

//       </div>

//     </div>
//   );
// }

// /* =========================================================
//    TOAST
// ========================================================= */

// function Toast({
//   type,
//   message,
//   onClose,
// }: {
//   type: ToastType;
//   message: string;
//   onClose: () => void;
// }) {
//   useEffect(() => {
//     const timer =
//       setTimeout(
//         onClose,
//         4000
//       );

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
