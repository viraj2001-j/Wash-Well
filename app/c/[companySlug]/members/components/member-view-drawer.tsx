// "use client";

// import { useEffect, useState } from "react";
// import {
//   X,
//   User,
//   ShieldCheck,
//   Tag,
//   MapPin,
//   Home,
//   Building,
//   FileText,
//   Key,
//   Pencil,
//   Power,
//   Trash2,
//   Loader2,
//   Calendar,
//   Phone,
//   Mail,
//   CreditCard,
// } from "lucide-react";
// import type { Member } from "../types";

// type Props = {
//   companySlug: string;
//   memberId: string | null;
//   memberData?: any;
//   onClose: () => void;
//   onUpdate: (member: any) => void;
//   onToggleStatus: (member: any) => void;
//   onDelete: (member: any) => void;
// };

// export function MemberViewDrawer({
//   companySlug,
//   memberId,
//   memberData,
//   onClose,
//   onUpdate,
//   onToggleStatus,
//   onDelete,
// }: Props) {
//   const [member, setMember] = useState<any | null>(memberData || null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string>("");

//   useEffect(() => {
//     if (memberData) {
//       setMember(memberData);
//     }
//   }, [memberData]);

//   useEffect(() => {
//     if (!memberId) {
//       setMember(null);
//       return;
//     }

//     async function fetchMemberDetails() {
//       if (!memberData) {
//         setLoading(true);
//       }
//       setError("");
//       try {
//         const res = await fetch(`/api/company/${companySlug}/users/${memberId}`);
//         const data = await res.json();
//         if (!res.ok || !data.success) {
//           throw new Error(data.error || "Unable to load member details.");
//         }
//         setMember(data.member);
//       } catch (err) {
//         if (!memberData) {
//           setError(err instanceof Error ? err.message : "Error fetching details.");
//         }
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchMemberDetails();
//   }, [companySlug, memberId, memberData]);

//   if (!memberId) return null;

//   const user = member?.user || {};
//   const isRep = user.role === "REP";
//   const customerTags = user.customerTags || [];
//   const routes = user.routes || [];

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity">
//       <div className="w-full max-w-md sm:max-w-lg lg:w-[460px] bg-white shadow-2xl flex flex-col h-full border-l border-[#ebe7f2]">
//         {/* Drawer Fixed Header */}
//         <div className="flex items-center justify-between border-b border-[#f1edff] px-5 py-4 bg-[#faf9fc] shrink-0">
//           <div className="flex items-center gap-3">
//             {user.profilePhoto ? (
//               <img
//                 src={user.profilePhoto}
//                 alt={user.name || "User Profile"}
//                 className="h-10 w-10 rounded-2xl object-cover border border-[#e2ddec]"
//               />
//             ) : (
//               <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5420d8] text-white font-bold text-sm shadow-xs">
//                 {(user.name || user.email || "U").charAt(0).toUpperCase()}
//               </div>
//             )}
//             <div>
//               <div className="flex items-center gap-1.5 flex-wrap">
//                 <h3 className="text-sm font-bold text-[#17141f]">
//                   {user.name || "Unnamed User"}
//                 </h3>
//                 <span className="rounded-md bg-[#f1edff] px-2 py-0.5 text-[10px] font-bold text-[#5420d8] uppercase">
//                   {user.role || member?.role || "STAFF"}
//                 </span>
//                 <span
//                   className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
//                     member?.isActive
//                       ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
//                       : "bg-red-50 text-red-700 border border-red-200"
//                   }`}
//                 >
//                   {member?.isActive ? "ACTIVE" : "INACTIVE"}
//                 </span>
//               </div>
//               <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
//             </div>
//           </div>
//           <button
//             onClick={onClose}
//             className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         {/* Loading / Error state */}
//         {loading ? (
//           <div className="flex-1 flex flex-col items-center justify-center p-8 text-gray-500">
//             <Loader2 className="h-8 w-8 animate-spin text-[#5420d8] mb-2" />
//             <p className="text-xs font-semibold">Loading member details...</p>
//           </div>
//         ) : error ? (
//           <div className="flex-1 p-6">
//             <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
//               {error}
//             </div>
//           </div>
//         ) : (
//           /* Scrollable Content Body */
//           <div className="flex-1 overflow-y-auto p-5 space-y-5">
//             {/* ACTION BUTTONS — DIRECTLY ABOVE PERSONAL & EMPLOYMENT DETAILS */}
//             <div className="flex items-center gap-2 pb-1">
//               <button
//                 type="button"
//                 onClick={() => onUpdate(member)}
//                 className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#5420d8] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4216b5] transition"
//               >
//                 <Pencil className="h-3.5 w-3.5" />
//                 Edit
//               </button>

//               <button
//                 type="button"
//                 onClick={() => onToggleStatus(member)}
//                 className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-xs transition ${
//                   member?.isActive ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
//                 }`}
//               >
//                 <Power className="h-3.5 w-3.5" />
//                 {member?.isActive ? "Inactivate" : "Activate"}
//               </button>

//               <button
//                 type="button"
//                 onClick={() => onDelete(member)}
//                 className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 transition"
//               >
//                 <Trash2 className="h-3.5 w-3.5" />
//                 Delete
//               </button>
//             </div>

//             {/* 1. Personal / Employment */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <User className="h-4 w-4 text-[#5420d8]" />
//                 Personal & Employment Details
//               </div>
//               <div className="grid grid-cols-2 gap-3 text-xs">
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Full Name
//                   </span>
//                   <span className="font-semibold text-gray-800">{user.name || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     National ID Number
//                   </span>
//                   <span className="font-mono text-gray-800">{user.nationalId || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Contact Mobile
//                   </span>
//                   <span className="text-gray-800">{user.phone || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Work Phone
//                   </span>
//                   <span className="text-gray-800">{user.workPhone || "—"}</span>
//                 </div>
//                 <div className="col-span-2">
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Email Address
//                   </span>
//                   <span className="text-gray-800">{user.email || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Base Salary
//                   </span>
//                   <span className="font-semibold text-gray-800">
//                     {user.salary !== undefined && user.salary !== null ? `LKR ${Number(user.salary).toLocaleString()}` : "—"}
//                   </span>
//                 </div>
//                 {isRep && (
//                   <div>
//                     <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                       Commission Rate
//                     </span>
//                     <span className="font-semibold text-[#5420d8]">
//                       {user.commissionRate !== undefined && user.commissionRate !== null
//                         ? `${user.commissionRate}${user.commissionType === "FIXED" ? " LKR" : "%"}`
//                         : "—"}
//                     </span>
//                   </div>
//                 )}
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Employee ID
//                   </span>
//                   <span className="font-mono text-gray-800">{user.employeeId || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Start Date
//                   </span>
//                   <span className="text-gray-800">
//                     {user.startDate ? new Date(user.startDate).toLocaleDateString() : "—"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* 2. Login & Access */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <Key className="h-4 w-4 text-[#5420d8]" />
//                 Login & Access Info
//               </div>
//               <div className="grid grid-cols-2 gap-3 text-xs">
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Username
//                   </span>
//                   <span className="font-mono font-bold text-[#5420d8]">{user.username || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Assigned Role
//                   </span>
//                   <span className="font-bold text-gray-800">{user.role || member.role}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Must Change Password
//                   </span>
//                   <span className="text-gray-800">{user.mustChangePassword ? "YES" : "NO"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Created Date
//                   </span>
//                   <span className="text-gray-800">
//                     {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "—"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* 3. Customer Access (if REP or ADMIN) */}
//             {(isRep || user.role === "ADMIN") && (
//               <div className="space-y-3">
//                 <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                   <Tag className="h-4 w-4 text-[#5420d8]" />
//                   Customer Access ({customerTags.length})
//                 </div>
//                 {customerTags.length > 0 ? (
//                   <div className="flex flex-wrap gap-1.5">
//                     {customerTags.map((ut: any) => (
//                       <span
//                         key={ut.id || ut.tag?.id}
//                         className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border"
//                         style={{
//                           backgroundColor: `${ut.tag?.color || "#5420d8"}15`,
//                           color: ut.tag?.color || "#5420d8",
//                           borderColor: `${ut.tag?.color || "#5420d8"}40`,
//                         }}
//                       >
//                         <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: ut.tag?.color || "#5420d8" }} />
//                         {ut.tag?.name}
//                       </span>
//                     ))}
//                   </div>
//                 ) : (
//                   <p className="text-xs text-gray-500 italic">No customer tags assigned.</p>
//                 )}
//               </div>
//             )}

//             {/* 4. Route Assignment (if REP) */}
//             {isRep && (
//               <div className="space-y-3">
//                 <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                   <MapPin className="h-4 w-4 text-[#5420d8]" />
//                   Route / Territory Assignment ({routes.length})
//                 </div>
//                 {routes.length > 0 ? (
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
//                     {routes.map((ur: any) => {
//                       const r = ur.route || {};
//                       return (
//                         <div
//                           key={ur.id || r.id}
//                           className="rounded-xl border border-[#ebe7f2] bg-[#faf9fc] p-3 space-y-1"
//                         >
//                           <div className="font-bold text-[#17141f]">
//                             <span className="text-[#5420d8] font-mono mr-1.5">{r.code}</span>
//                             {r.name}
//                           </div>
//                           <div className="text-[10px] text-gray-500">
//                             {r.district ? `${r.district} • ` : ""}
//                             {r.frequency || "DAILY"} • {r.targetCalls || 20} Target Visits
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 ) : (
//                   <p className="text-xs text-gray-500 italic">No territory routes assigned.</p>
//                 )}
//               </div>
//             )}

//             {/* 5. Address */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <Home className="h-4 w-4 text-[#5420d8]" />
//                 Residential & GPS Address
//               </div>
//               <div className="grid grid-cols-2 gap-3 text-xs">
//                 <div className="col-span-2">
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Address Line 1 & 2
//                   </span>
//                   <span className="text-gray-800">
//                     {[user.address1, user.address2].filter(Boolean).join(", ") || "—"}
//                   </span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     City / Town
//                   </span>
//                   <span className="text-gray-800">{user.city || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Province / State
//                   </span>
//                   <span className="text-gray-800">{user.province || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Postal Code
//                   </span>
//                   <span className="text-gray-800">{user.postalCode || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Country
//                   </span>
//                   <span className="text-gray-800">{user.country || "Sri Lanka"}</span>
//                 </div>
//                 {user.latitude && user.longitude && (
//                   <div className="col-span-2">
//                     <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                       GPS Coordinates
//                     </span>
//                     <span className="font-mono text-gray-800">
//                       Lat: {user.latitude}, Long: {user.longitude}
//                     </span>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {/* 6. Bank Details */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <Building className="h-4 w-4 text-[#5420d8]" />
//                 Bank Details
//               </div>
//               <div className="grid grid-cols-2 gap-3 text-xs">
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Account Holder
//                   </span>
//                   <span className="font-semibold text-gray-800">{user.bankAccountName || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Account Number
//                   </span>
//                   <span className="font-mono font-bold text-gray-800">{user.bankAccountNumber || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Account Type
//                   </span>
//                   <span className="text-gray-800">{user.bankAccountType || "SAVINGS"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Bank Name & Branch
//                   </span>
//                   <span className="text-gray-800">
//                     {[user.bankName, user.bankBranch].filter(Boolean).join(" - ") || "—"}
//                   </span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     IFSC / SWIFT
//                   </span>
//                   <span className="font-mono text-gray-800">
//                     {[user.ifscCode, user.swiftCode].filter(Boolean).join(" / ") || "—"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* 7. Other & Terms */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <FileText className="h-4 w-4 text-[#5420d8]" />
//                 Other & Terms Consent
//               </div>
//               <div className="space-y-2 text-xs">
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Notes & Remarks
//                   </span>
//                   <p className="text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-200 mt-1">
//                     {user.notes || "No special notes."}
//                   </p>
//                 </div>
//                 <div className="flex items-center gap-2 text-emerald-700 font-semibold pt-1">
//                   <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
//                   <span>
//                     Terms Accepted: {user.termsAccepted ? "YES" : "NO"}
//                     {user.termsAcceptedAt && ` on ${new Date(user.termsAcceptedAt).toLocaleDateString()}`}
//                   </span>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




// "use client";

// import { useEffect, useState } from "react";
// import {
//   X,
//   User,
//   ShieldCheck,
//   Tag,
//   MapPin,
//   Home,
//   Building,
//   FileText,
//   Key,
//   Pencil,
//   Power,
//   Trash2,
//   Loader2,
//   Calendar,
//   Phone,
//   Mail,
//   CreditCard,
// } from "lucide-react";
// import type { Member } from "../types";

// type Props = {
//   companySlug: string;
//   memberId: string | null;
//   memberData?: any;
//   onClose: () => void;
//   onUpdate: (member: any) => void;
//   onToggleStatus: (member: any) => void;
//   onDelete: (member: any) => void;
// };

// export function MemberViewDrawer({
//   companySlug,
//   memberId,
//   memberData,
//   onClose,
//   onUpdate,
//   onToggleStatus,
//   onDelete,
// }: Props) {
//   const [member, setMember] = useState<any | null>(memberData || null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string>("");

//   useEffect(() => {
//     if (memberData) {
//       setMember(memberData);
//     }
//   }, [memberData]);

//   useEffect(() => {
//     if (!memberId) {
//       setMember(null);
//       return;
//     }

//     async function fetchMemberDetails() {
//       if (!memberData) {
//         setLoading(true);
//       }

//       setError("");

//       try {
//         const res = await fetch(
//           `/api/company/${companySlug}/users/${memberId}`
//         );

//         const data = await res.json();

//         if (!res.ok || !data.success) {
//           throw new Error(
//             data.error || "Unable to load member details."
//           );
//         }

//         setMember(data.member);
//       } catch (err) {
//         if (!memberData) {
//           setError(
//             err instanceof Error
//               ? err.message
//               : "Error fetching details."
//           );
//         }
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchMemberDetails();
//   }, [companySlug, memberId, memberData]);

//   if (!memberId) return null;

//   const user = member?.user || {};
//   const isRep = user.role === "REP";
//   const customerTags = user.customerTags || [];
//   const routes = user.routes || [];

//   const displayName =
//     user.name || user.email || "Unnamed User";

//   const initials = displayName
//     .split(" ")
//     .filter(Boolean)
//     .slice(0, 2)
//     .map((part: string) => part.charAt(0).toUpperCase())
//     .join("");

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
//       <div
//         className="
//           flex h-full w-full flex-col
//           bg-white
//           shadow-2xl
//           border-l border-gray-200
//           sm:max-w-xl
//           lg:max-w-[620px]
//         "
//       >
//         {/* =========================================================
//             HEADER
//         ========================================================= */}
//         <div className="shrink-0 border-b border-gray-200 bg-white">
//           <div className="flex items-start justify-between px-6 py-5">
//             <div className="flex min-w-0 items-center gap-4">
//               {user.profilePhoto ? (
//                 <img
//                   src={user.profilePhoto}
//                   alt={displayName}
//                   className="
//                     h-14 w-14 shrink-0
//                     rounded-2xl
//                     object-cover
//                     border border-gray-200
//                     shadow-sm
//                   "
//                 />
//               ) : (
//                 <div
//                   className="
//                     flex h-14 w-14 shrink-0
//                     items-center justify-center
//                     rounded-2xl
//                     bg-[#5420d8]
//                     text-white
//                     text-lg
//                     font-bold
//                     shadow-sm
//                   "
//                 >
//                   {initials || "U"}
//                 </div>
//               )}

//               <div className="min-w-0">
//                 <div className="flex flex-wrap items-center gap-2">
//                   <h2 className="truncate text-base font-bold text-gray-900">
//                     {displayName}
//                   </h2>

//                   <span
//                     className="
//                       rounded-lg
//                       bg-[#f1edff]
//                       px-2.5 py-1
//                       text-[10px]
//                       font-bold
//                       uppercase
//                       tracking-wide
//                       text-[#5420d8]
//                     "
//                   >
//                     {user.role || member?.role || "STAFF"}
//                   </span>

//                   <span
//                     className={`
//                       rounded-lg
//                       px-2.5 py-1
//                       text-[10px]
//                       font-bold
//                       uppercase
//                       tracking-wide
//                       border
//                       ${
//                         member?.isActive
//                           ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                           : "border-red-200 bg-red-50 text-red-700"
//                       }
//                     `}
//                   >
//                     {member?.isActive ? "Active" : "Inactive"}
//                   </span>
//                 </div>

//                 <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
//                   {user.email && (
//                     <span className="flex items-center gap-1.5">
//                       <Mail className="h-3.5 w-3.5" />
//                       {user.email}
//                     </span>
//                   )}

//                   {user.phone && (
//                     <span className="flex items-center gap-1.5">
//                       <Phone className="h-3.5 w-3.5" />
//                       {user.phone}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             </div>

//             <button
//               onClick={onClose}
//               className="
//                 ml-3 shrink-0
//                 rounded-xl
//                 p-2
//                 text-gray-400
//                 transition
//                 hover:bg-gray-100
//                 hover:text-gray-700
//               "
//             >
//               <X className="h-5 w-5" />
//             </button>
//           </div>
//         </div>

//         {/* =========================================================
//             LOADING
//         ========================================================= */}
//         {loading ? (
//           <div className="flex flex-1 flex-col items-center justify-center">
//             <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#5420d8]" />
//             <p className="text-sm font-semibold text-gray-600">
//               Loading member details...
//             </p>
//           </div>
//         ) : error ? (
//           <div className="flex-1 p-6">
//             <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
//               {error}
//             </div>
//           </div>
//         ) : (
//           <>
//             {/* =====================================================
//                 ACTION BAR
//             ===================================================== */}
//             <div className="shrink-0 border-b border-gray-200 bg-gray-50/80 px-6 py-3">
//               <div className="flex gap-2">
//                 <button
//                   type="button"
//                   onClick={() => onUpdate(member)}
//                   className="
//                     flex flex-1 items-center justify-center gap-2
//                     rounded-xl
//                     bg-[#5420d8]
//                     px-3 py-2.5
//                     text-xs font-bold text-white
//                     shadow-sm
//                     transition
//                     hover:bg-[#4216b5]
//                   "
//                 >
//                   <Pencil className="h-4 w-4" />
//                   Edit
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => onToggleStatus(member)}
//                   className={`
//                     flex flex-1 items-center justify-center gap-2
//                     rounded-xl
//                     px-3 py-2.5
//                     text-xs font-bold text-white
//                     shadow-sm
//                     transition
//                     ${
//                       member?.isActive
//                         ? "bg-amber-600 hover:bg-amber-700"
//                         : "bg-emerald-600 hover:bg-emerald-700"
//                     }
//                   `}
//                 >
//                   <Power className="h-4 w-4" />
//                   {member?.isActive ? "Inactivate" : "Activate"}
//                 </button>

//                 <button
//                   type="button"
//                   onClick={() => onDelete(member)}
//                   className="
//                     flex flex-1 items-center justify-center gap-2
//                     rounded-xl
//                     bg-red-600
//                     px-3 py-2.5
//                     text-xs font-bold text-white
//                     shadow-sm
//                     transition
//                     hover:bg-red-700
//                   "
//                 >
//                   <Trash2 className="h-4 w-4" />
//                   Delete
//                 </button>
//               </div>
//             </div>

//             {/* =====================================================
//                 SCROLLABLE CONTENT
//             ===================================================== */}
//             <div className="flex-1 overflow-y-auto bg-[#f8f8fb]">
//               <div className="space-y-4 p-5 sm:p-6">

//                 {/* =================================================
//                     1. PERSONAL / EMPLOYMENT
//                 ================================================= */}
//                 <SectionCard
//                   icon={<User className="h-4 w-4" />}
//                   title="Personal & Employment Details"
//                   subtitle="Basic employee information"
//                 >
//                   <InfoGrid>
//                     <InfoItem
//                       label="Full Name"
//                       value={user.name}
//                     />

//                     <InfoItem
//                       label="National ID Number"
//                       value={user.nationalId}
//                       mono
//                     />

//                     <InfoItem
//                       label="Contact Mobile"
//                       value={user.phone}
//                     />

//                     <InfoItem
//                       label="Work Phone"
//                       value={user.workPhone}
//                     />

//                     <InfoItem
//                       label="Email Address"
//                       value={user.email}
//                       full
//                     />

//                     <InfoItem
//                       label="Base Salary"
//                       value={
//                         user.salary !== undefined &&
//                         user.salary !== null
//                           ? `LKR ${Number(
//                               user.salary
//                             ).toLocaleString()}`
//                           : undefined
//                       }
//                       strong
//                     />

//                     <InfoItem
//                       label="Commission"
//                       value={
//                         user.commissionRate !== undefined &&
//                         user.commissionRate !== null
//                           ? `${user.commissionRate}${
//                               user.commissionType === "FIXED"
//                                 ? " LKR"
//                                 : "%"
//                             }`
//                           : undefined
//                       }
//                       accent
//                     />

//                     <InfoItem
//                       label="Type"
//                       value={user.role || member?.role}
//                       strong
//                     />

//                     <InfoItem
//                       label="Employee ID"
//                       value={user.employeeId}
//                       mono
//                     />

//                     <InfoItem
//                       label="Start Date"
//                       value={
//                         user.startDate
//                           ? new Date(
//                               user.startDate
//                             ).toLocaleDateString()
//                           : undefined
//                       }
//                     />
//                   </InfoGrid>
//                 </SectionCard>

//                 {/* =================================================
//                     2. LOGIN
//                 ================================================= */}
//                 <SectionCard
//                   icon={<Key className="h-4 w-4" />}
//                   title="Login & Access Info"
//                   subtitle="Account and authentication details"
//                 >
//                   <InfoGrid>
//                     <InfoItem
//                       label="Username"
//                       value={user.username}
//                       mono
//                       accent
//                     />

//                     <InfoItem
//                       label="Assigned Role"
//                       value={user.role || member?.role}
//                       strong
//                     />

//                     <InfoItem
//                       label="Must Change Password"
//                       value={
//                         user.mustChangePassword ? "YES" : "NO"
//                       }
//                       badge={
//                         user.mustChangePassword
//                           ? "warning"
//                           : "success"
//                       }
//                     />

//                     <InfoItem
//                       label="Created Date"
//                       value={
//                         user.createdAt
//                           ? new Date(
//                               user.createdAt
//                             ).toLocaleDateString()
//                           : undefined
//                       }
//                     />
//                   </InfoGrid>
//                 </SectionCard>

//                 {/* =================================================
//                     3. CUSTOMER ACCESS
//                 ================================================= */}
//                 {(isRep || user.role === "ADMIN") && (
//                   <SectionCard
//                     icon={<Tag className="h-4 w-4" />}
//                     title="Customer Access"
//                     subtitle={`${customerTags.length} customer access tag${
//                       customerTags.length === 1 ? "" : "s"
//                     } assigned`}
//                   >
//                     {customerTags.length > 0 ? (
//                       <div className="flex flex-wrap gap-2">
//                         {customerTags.map((ut: any) => {
//                           const color =
//                             ut.tag?.color || "#5420d8";

//                           return (
//                             <span
//                               key={ut.id || ut.tag?.id}
//                               className="
//                                 inline-flex
//                                 items-center
//                                 gap-2
//                                 rounded-xl
//                                 border
//                                 px-3
//                                 py-2
//                                 text-[11px]
//                                 font-semibold
//                               "
//                               style={{
//                                 backgroundColor: `${color}12`,
//                                 color,
//                                 borderColor: `${color}35`,
//                               }}
//                             >
//                               <span
//                                 className="h-2 w-2 rounded-full"
//                                 style={{
//                                   backgroundColor: color,
//                                 }}
//                               />

//                               {ut.tag?.name || "Unnamed Tag"}
//                             </span>
//                           );
//                         })}
//                       </div>
//                     ) : (
//                       <EmptyState text="No customer tags assigned." />
//                     )}
//                   </SectionCard>
//                 )}

//                 {/* =================================================
//                     5. ADDRESS
//                 ================================================= */}
//                 <SectionCard
//                   icon={<Home className="h-4 w-4" />}
//                   title="Residential & GPS Address"
//                   subtitle="Residential location information"
//                 >
//                   <InfoGrid>
//                     <InfoItem
//                       label="Address Line 1 & 2"
//                       value={[
//                         user.address1,
//                         user.address2,
//                       ]
//                         .filter(Boolean)
//                         .join(", ")}
//                       full
//                     />

//                     <InfoItem
//                       label="City / Town"
//                       value={user.city}
//                     />

//                     <InfoItem
//                       label="Province / State"
//                       value={user.province}
//                     />

//                     <InfoItem
//                       label="Postal Code"
//                       value={user.postalCode}
//                     />

//                     <InfoItem
//                       label="Country"
//                       value={user.country || "Sri Lanka"}
//                     />

//                     {user.latitude &&
//                       user.longitude && (
//                         <div className="col-span-2">
//                           <div className="rounded-xl border border-[#ddd4f6] bg-[#faf8ff] p-3">
//                             <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
//                               <MapPin className="h-3.5 w-3.5" />
//                               GPS Coordinates
//                             </div>

//                             <span className="font-mono text-xs text-gray-800">
//                               Lat: {user.latitude}
//                               <span className="mx-2 text-gray-300">
//                                 |
//                               </span>
//                               Long: {user.longitude}
//                             </span>
//                           </div>
//                         </div>
//                       )}
//                   </InfoGrid>
//                 </SectionCard>

//                 {/* =================================================
//                     6. BANK
//                 ================================================= */}
//                 <SectionCard
//                   icon={<Building className="h-4 w-4" />}
//                   title="Bank Details"
//                   subtitle="Salary and banking information"
//                 >
//                   <InfoGrid>
//                     <InfoItem
//                       label="Account Holder"
//                       value={user.bankAccountName}
//                       strong
//                     />

//                     <InfoItem
//                       label="Account Number"
//                       value={user.bankAccountNumber}
//                       mono
//                       strong
//                     />

//                     <InfoItem
//                       label="Account Type"
//                       value={
//                         user.bankAccountType || "SAVINGS"
//                       }
//                     />

//                     <InfoItem
//                       label="Bank Name & Branch"
//                       value={[
//                         user.bankName,
//                         user.bankBranch,
//                       ]
//                         .filter(Boolean)
//                         .join(" - ")}
//                     />

//                     <InfoItem
//                       label="IFSC / SWIFT"
//                       value={[
//                         user.ifscCode,
//                         user.swiftCode,
//                       ]
//                         .filter(Boolean)
//                         .join(" / ")}
//                       mono
//                       full
//                     />
//                   </InfoGrid>
//                 </SectionCard>

//                 {/* =================================================
//                     7. OTHER
//                 ================================================= */}
//                 <SectionCard
//                   icon={<FileText className="h-4 w-4" />}
//                   title="Other & Terms Consent"
//                   subtitle="Notes and agreement information"
//                 >
//                   <div className="space-y-4">
//                     <div>
//                       <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//                         Notes & Remarks
//                       </div>

//                       <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs leading-5 text-gray-700">
//                         {user.notes || "No special notes."}
//                       </div>
//                     </div>

//                     <div
//                       className={`
//                         flex items-center gap-3
//                         rounded-xl
//                         border
//                         px-3.5 py-3
//                         ${
//                           user.termsAccepted
//                             ? "border-emerald-200 bg-emerald-50"
//                             : "border-gray-200 bg-gray-50"
//                         }
//                       `}
//                     >
//                       <div
//                         className={`
//                           flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
//                           ${
//                             user.termsAccepted
//                               ? "bg-emerald-100"
//                               : "bg-gray-200"
//                           }
//                         `}
//                       >
//                         <ShieldCheck
//                           className={`
//                             h-4 w-4
//                             ${
//                               user.termsAccepted
//                                 ? "text-emerald-600"
//                                 : "text-gray-500"
//                             }
//                           `}
//                         />
//                       </div>

//                       <div>
//                         <p className="text-xs font-bold text-gray-800">
//                           Terms Accepted
//                         </p>

//                         <p
//                           className={`
//                             mt-0.5 text-[11px] font-medium
//                             ${
//                               user.termsAccepted
//                                 ? "text-emerald-700"
//                                 : "text-gray-500"
//                             }
//                           `}
//                         >
//                           {user.termsAccepted
//                             ? `YES${
//                                 user.termsAcceptedAt
//                                   ? ` • ${new Date(
//                                       user.termsAcceptedAt
//                                     ).toLocaleDateString()}`
//                                   : ""
//                               }`
//                             : "NO"}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 </SectionCard>

//                 {/* Bottom spacing */}
//                 <div className="h-2" />
//               </div>
//             </div>
//           </>
//         )}
//       </div>
//     </div>
//   );
// }

// /* ===============================================================
//    SECTION CARD
// =============================================================== */

// function SectionCard({
//   icon,
//   title,
//   subtitle,
//   children,
// }: {
//   icon: React.ReactNode;
//   title: string;
//   subtitle?: string;
//   children: React.ReactNode;
// }) {
//   return (
//     <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
//       <div className="flex items-center gap-3 border-b border-gray-100 px-5 py-4">
//         <div
//           className="
//             flex h-9 w-9 shrink-0
//             items-center justify-center
//             rounded-xl
//             bg-[#f1edff]
//             text-[#5420d8]
//           "
//         >
//           {icon}
//         </div>

//         <div className="min-w-0">
//           <h3 className="text-sm font-bold text-gray-900">
//             {title}
//           </h3>

//           {subtitle && (
//             <p className="mt-0.5 text-[11px] text-gray-400">
//               {subtitle}
//             </p>
//           )}
//         </div>
//       </div>

//       <div className="p-5">{children}</div>
//     </section>
//   );
// }

// /* ===============================================================
//    INFO GRID
// =============================================================== */

// function InfoGrid({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
//       {children}
//     </div>
//   );
// }

// /* ===============================================================
//    INFO ITEM
// =============================================================== */

// function InfoItem({
//   label,
//   value,
//   full = false,
//   mono = false,
//   strong = false,
//   accent = false,
//   badge,
// }: {
//   label: string;
//   value?: string | number | null;
//   full?: boolean;
//   mono?: boolean;
//   strong?: boolean;
//   accent?: boolean;
//   badge?: "success" | "warning";
// }) {
//   const displayValue =
//     value !== undefined &&
//     value !== null &&
//     String(value).trim() !== ""
//       ? String(value)
//       : "—";

//   return (
//     <div className={full ? "sm:col-span-2" : ""}>
//       <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-400">
//         {label}
//       </div>

//       {badge ? (
//         <span
//           className={`
//             inline-flex
//             rounded-lg
//             border
//             px-2.5 py-1
//             text-[10px]
//             font-bold
//             ${
//               badge === "success"
//                 ? "border-emerald-200 bg-emerald-50 text-emerald-700"
//                 : "border-amber-200 bg-amber-50 text-amber-700"
//             }
//           `}
//         >
//           {displayValue}
//         </span>
//       ) : (
//         <div
//           className={`
//             break-words
//             text-xs
//             ${
//               strong
//                 ? "font-bold text-gray-900"
//                 : "font-medium text-gray-700"
//             }
//             ${
//               mono
//                 ? "font-mono tracking-tight"
//                 : ""
//             }
//             ${
//               accent
//                 ? "!text-[#5420d8]"
//                 : ""
//             }
//           `}
//         >
//           {displayValue}
//         </div>
//       )}
//     </div>
//   );
// }

// /* ===============================================================
//    MINI STAT
// =============================================================== */

// function MiniStat({
//   label,
//   value,
// }: {
//   label: string;
//   value: string;
// }) {
//   return (
//     <div className="rounded-xl border border-gray-200 bg-white px-3 py-2.5">
//       <div className="text-[9px] font-bold uppercase tracking-wider text-gray-400">
//         {label}
//       </div>

//       <div className="mt-1 text-xs font-bold text-gray-800">
//         {value}
//       </div>
//     </div>
//   );
// }

// /* ===============================================================
//    EMPTY STATE
// =============================================================== */

// function EmptyState({ text }: { text: string }) {
//   return (
//     <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center">
//       <p className="text-xs font-medium text-gray-400">
//         {text}
//       </p>
//     </div>
//   );
// }



"use client";

import { useEffect, useState } from "react";
import {
  X,
  User,
  ShieldCheck,
  Tag,
  MapPin,
  Home,
  Building,
  FileText,
  Key,
  Pencil,
  Power,
  Trash2,
  Loader2,
  Calendar,
  Phone,
  Mail,
  CreditCard,
} from "lucide-react";
import type { Member } from "../types";

type Props = {
  companySlug: string;
  memberId: string | null;
  memberData?: any;
  onClose: () => void;
  onUpdate: (member: any) => void;
  onToggleStatus: (member: any) => void;
  onDelete: (member: any) => void;
};

export function MemberViewDrawer({
  companySlug,
  memberId,
  memberData,
  onClose,
  onUpdate,
  onToggleStatus,
  onDelete,
}: Props) {
  const [member, setMember] = useState<any | null>(memberData || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (memberData) {
      setMember(memberData);
    }
  }, [memberData]);

  useEffect(() => {
    if (!memberId) {
      setMember(null);
      return;
    }

    async function fetchMemberDetails() {
      if (!memberData) {
        setLoading(true);
      }

      setError("");

      try {
        const res = await fetch(
          `/api/company/${companySlug}/users/${memberId}`
        );

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(
            data.error || "Unable to load member details."
          );
        }

        setMember(data.member);
      } catch (err) {
        if (!memberData) {
          setError(
            err instanceof Error
              ? err.message
              : "Error fetching details."
          );
        }
      } finally {
        setLoading(false);
      }
    }

    fetchMemberDetails();
  }, [companySlug, memberId, memberData]);

  if (!memberId) return null;

  const user = member?.user || {};
  const isRep = user.role === "REP";
  const customerTags = user.customerTags || [];
  const routes = user.routes || [];

  const displayName =
    user.name || user.email || "Unnamed User";

  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[2px]">
      <div
        className="
          flex h-full w-full flex-col
          bg-white
          shadow-2xl
          border-l border-gray-200
          sm:max-w-md
          lg:max-w-lg
        "
      >
        {/* =========================================================
            HEADER
        ========================================================= */}
        <div className="shrink-0 border-b border-gray-200 bg-white">
          <div className="flex items-center justify-between px-6 py-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5420d8]">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f1edff]">
                <User className="h-4 w-4" />
              </div>
              <span>Member Details</span>
            </div>

            <button
              onClick={onClose}
              className="
                rounded-full
                p-2
                text-gray-400
                transition
                hover:bg-gray-100
                hover:text-gray-700
              "
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* =========================================================
            LOADING
        ========================================================= */}
        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center">
            <Loader2 className="mb-3 h-8 w-8 animate-spin text-[#5420d8]" />
            <p className="text-sm font-semibold text-gray-600">
              Loading member details...
            </p>
          </div>
        ) : error ? (
          <div className="flex-1 p-6">
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          </div>
        ) : (
          <>
            {/* =====================================================
                SCROLLABLE CONTENT
            ===================================================== */}
            <div className="flex-1 overflow-y-auto bg-white">
              <div className="space-y-8 p-6">

                {/* Top Profile Card Section */}
                <div className="space-y-5">
                  <div className="flex items-start justify-between">
                    <div className="flex min-w-0 items-center gap-4">
                      {user.profilePhoto ? (
                        <img
                          src={user.profilePhoto}
                          alt={displayName}
                          className="
                            h-16 w-16 shrink-0
                            rounded-2xl
                            object-cover
                            border border-gray-200
                            shadow-sm
                          "
                        />
                      ) : (
                        <div
                          className="
                            flex h-16 w-16 shrink-0
                            items-center justify-center
                            rounded-2xl
                            bg-[#5420d8]
                            text-white
                            text-xl
                            font-bold
                            shadow-sm
                          "
                        >
                          {initials || "U"}
                        </div>
                      )}

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-xl font-bold text-gray-900">
                            {displayName}
                          </h2>

                          <span
                            className={`
                              flex items-center gap-1.5
                              rounded-full
                              px-3 py-1
                              text-[11px]
                              font-bold
                              ${
                                member?.isActive
                                  ? "bg-emerald-50 text-emerald-600"
                                  : "bg-red-50 text-red-600"
                              }
                            `}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${member?.isActive ? "bg-emerald-500" : "bg-red-500"}`} />
                            {member?.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-2">
                          <span className="text-xs font-bold text-[#5420d8]">
                            {user.role || member?.role || "STAFF"}
                          </span>
                          {user.employeeId && (
                            <>
                              <span className="text-gray-300">•</span>
                              <span className="text-xs font-mono text-gray-500">
                                {user.employeeId}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons Row */}
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onUpdate(member)}
                      className="
                        flex flex-1 items-center justify-center gap-2
                        rounded-full
                        bg-[#5420d8]
                        px-4 py-3
                        text-xs font-bold text-white
                        shadow-sm
                        transition
                        hover:bg-[#4216b5]
                      "
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleStatus(member)}
                      className={`
                        flex flex-1 items-center justify-center gap-2
                        rounded-full
                        px-4 py-3
                        text-xs font-bold
                        shadow-sm
                        transition
                        ${
                          member?.isActive
                            ? "border border-red-200 bg-red-50/50 text-red-600 hover:bg-red-100/50"
                            : "border border-emerald-200 bg-emerald-50/50 text-emerald-600 hover:bg-emerald-100/50"
                        }
                      `}
                    >
                      <Power className="h-4 w-4" />
                      {member?.isActive ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      type="button"
                      onClick={() => onDelete(member)}
                      className="
                        flex flex-1 items-center justify-center gap-2
                        rounded-full
                        bg-gray-900
                        px-4 py-3
                        text-xs font-bold text-white
                        shadow-sm
                        transition
                        hover:bg-black
                      "
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>

                  {/* Summary Stat Cards */}
                  <div className="grid grid-cols-3 gap-3">
                    <MiniStat label="Role" value={user.role || member?.role || "STAFF"} />
                    <MiniStat label="Base Salary" value={user.salary !== undefined && user.salary !== null ? `LKR ${Number(user.salary).toLocaleString()}` : "—"} />
                    <MiniStat label="Status" value={member?.isActive ? "Active" : "Inactive"} />
                  </div>
                </div>

                {/* =================================================
                    1. CONTACT INFORMATION
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Contact Information</h3>
                    <p className="text-[11px] text-gray-400">Company contact details</p>
                  </div>

                  <div className="space-y-3">
                    <InfoCardItem
                      icon={<Mail className="h-4 w-4 text-[#5420d8]" />}
                      label="EMAIL"
                      value={user.email}
                    />
                    <InfoCardItem
                      icon={<Phone className="h-4 w-4 text-[#5420d8]" />}
                      label="PHONE"
                      value={user.phone}
                    />
                  </div>
                </div>

                {/* =================================================
                    2. PERSONAL & EMPLOYMENT DETAILS
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Personal & Employment Details</h3>
                    <p className="text-[11px] text-gray-400">Basic employee information</p>
                  </div>

                  <InfoGrid>
                    <InfoItem label="Full Name" value={user.name} />
                    <InfoItem label="National ID Number" value={user.nationalId} mono />
                    <InfoItem label="Contact Mobile" value={user.phone} />
                    <InfoItem label="Work Phone" value={user.workPhone} />
                    <InfoItem label="Email Address" value={user.email} full />
                    <InfoItem label="Base Salary" value={user.salary !== undefined && user.salary !== null ? `LKR ${Number(user.salary).toLocaleString()}` : undefined} strong />
                    <InfoItem label="Commission" value={user.commissionRate !== undefined && user.commissionRate !== null ? `${user.commissionRate}${user.commissionType === "FIXED" ? " LKR" : "%"}` : undefined} accent />
                    <InfoItem label="Type" value={user.role || member?.role} strong />
                    <InfoItem label="Employee ID" value={user.employeeId} mono />
                    <InfoItem label="Start Date" value={user.startDate ? new Date(user.startDate).toLocaleDateString() : undefined} />
                  </InfoGrid>
                </div>

                {/* =================================================
                    3. LOGIN & ACCESS INFO
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Login & Access Info</h3>
                    <p className="text-[11px] text-gray-400">Account and authentication details</p>
                  </div>

                  <InfoGrid>
                    <InfoItem label="Username" value={user.username} mono accent />
                    <InfoItem label="Assigned Role" value={user.role || member?.role} strong />
                    <InfoItem label="Must Change Password" value={user.mustChangePassword ? "YES" : "NO"} badge={user.mustChangePassword ? "warning" : "success"} />
                    <InfoItem label="Created Date" value={user.createdAt ? new Date(user.createdAt).toLocaleDateString() : undefined} />
                  </InfoGrid>
                </div>

                {/* =================================================
                    4. CUSTOMER ACCESS
                ================================================ = */}
                {(isRep || user.role === "ADMIN") && (
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">Customer Access</h3>
                      <p className="text-[11px] text-gray-400">
                        {customerTags.length} customer access tag{customerTags.length === 1 ? "" : "s"} assigned
                      </p>
                    </div>

                    {customerTags.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {customerTags.map((ut: any) => {
                          const color = ut.tag?.color || "#5420d8";
                          return (
                            <span
                              key={ut.id || ut.tag?.id}
                              className="
                                inline-flex
                                items-center
                                gap-2
                                rounded-xl
                                border
                                px-3
                                py-2
                                text-[11px]
                                font-semibold
                              "
                              style={{
                                backgroundColor: `${color}12`,
                                color,
                                borderColor: `${color}35`,
                              }}
                            >
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{
                                  backgroundColor: color,
                                }}
                              />
                              {ut.tag?.name || "Unnamed Tag"}
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <EmptyState text="No customer tags assigned." />
                    )}
                  </div>
                )}

                {/* =================================================
                    5. RESIDENTIAL & GPS ADDRESS
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Residential & GPS Address</h3>
                    <p className="text-[11px] text-gray-400">Residential location information</p>
                  </div>

                  <InfoGrid>
                    <InfoItem
                      label="Address Line 1 & 2"
                      value={[user.address1, user.address2].filter(Boolean).join(", ")}
                      full
                    />
                    <InfoItem label="City / Town" value={user.city} />
                    <InfoItem label="Province / State" value={user.province} />
                    <InfoItem label="Postal Code" value={user.postalCode} />
                    <InfoItem label="Country" value={user.country || "Sri Lanka"} />

                    {user.latitude && user.longitude && (
                      <div className="col-span-2">
                        <div className="rounded-xl border border-[#ddd4f6] bg-[#faf8ff] p-3">
                          <div className="mb-1 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
                            <MapPin className="h-3.5 w-3.5" />
                            GPS Coordinates
                          </div>
                          <span className="font-mono text-xs text-gray-800">
                            Lat: {user.latitude}
                            <span className="mx-2 text-gray-300">|</span>
                            Long: {user.longitude}
                          </span>
                        </div>
                      </div>
                    )}
                  </InfoGrid>
                </div>

                {/* =================================================
                    6. BANK DETAILS
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Bank Details</h3>
                    <p className="text-[11px] text-gray-400">Salary and banking information</p>
                  </div>

                  <InfoGrid>
                    <InfoItem label="Account Holder" value={user.bankAccountName} strong />
                    <InfoItem label="Account Number" value={user.bankAccountNumber} mono strong />
                    <InfoItem label="Account Type" value={user.bankAccountType || "SAVINGS"} />
                    <InfoItem
                      label="Bank Name & Branch"
                      value={[user.bankName, user.bankBranch].filter(Boolean).join(" - ")}
                    />
                    <InfoItem
                      label="IFSC / SWIFT"
                      value={[user.ifscCode, user.swiftCode].filter(Boolean).join(" / ")}
                      mono
                      full
                    />
                  </InfoGrid>
                </div>

                {/* =================================================
                    7. OTHER & TERMS CONSENT
                ================================================ = */}
                <div className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">Other & Terms Consent</h3>
                    <p className="text-[11px] text-gray-400">Notes and agreement information</p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Notes & Remarks
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs leading-5 text-gray-700">
                        {user.notes || "No special notes."}
                      </div>
                    </div>

                    <div
                      className={`
                        flex items-center gap-3
                        rounded-xl
                        border
                        px-3.5 py-3
                        ${
                          user.termsAccepted
                            ? "border-emerald-200 bg-emerald-50"
                            : "border-gray-200 bg-gray-50"
                        }
                      `}
                    >
                      <div
                        className={`
                          flex h-8 w-8 shrink-0 items-center justify-center rounded-lg
                          ${user.termsAccepted ? "bg-emerald-100" : "bg-gray-200"}
                        `}
                      >
                        <ShieldCheck
                          className={`
                            h-4 w-4
                            ${user.termsAccepted ? "text-emerald-600" : "text-gray-500"}
                          `}
                        />
                      </div>

                      <div>
                        <p className="text-xs font-bold text-gray-800">
                          Terms Accepted
                        </p>
                        <p
                          className={`
                            mt-0.5 text-[11px] font-medium
                            ${user.termsAccepted ? "text-emerald-700" : "text-gray-500"}
                          `}
                        >
                          {user.termsAccepted
                            ? `YES${
                                user.termsAcceptedAt
                                  ? ` • ${new Date(
                                      user.termsAcceptedAt
                                    ).toLocaleDateString()}`
                                  : ""
                              }`
                            : "NO"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom spacing */}
                <div className="h-4" />
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ===============================================================
   INFO CARD ITEM
=============================================================== */

function InfoCardItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-gray-50/60 p-4 transition hover:bg-gray-50">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm border border-gray-100">
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
          {label}
        </div>
        <div className="mt-0.5 truncate text-xs font-bold text-gray-900">
          {value || "—"}
        </div>
      </div>
    </div>
  );
}

/* ===============================================================
   INFO GRID
=============================================================== */

function InfoGrid({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-5 rounded-2xl border border-gray-100 bg-gray-50/40 p-5 sm:grid-cols-2">
      {children}
    </div>
  );
}

/* ===============================================================
   INFO ITEM
=============================================================== */

function InfoItem({
  label,
  value,
  full = false,
  mono = false,
  strong = false,
  accent = false,
  badge,
}: {
  label: string;
  value?: string | number | null;
  full?: boolean;
  mono?: boolean;
  strong?: boolean;
  accent?: boolean;
  badge?: "success" | "warning";
}) {
  const displayValue =
    value !== undefined &&
    value !== null &&
    String(value).trim() !== ""
      ? String(value)
      : "—";

  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </div>

      {badge ? (
        <span
          className={`
            inline-flex
            rounded-lg
            border
            px-2.5 py-1
            text-[10px]
            font-bold
            ${
              badge === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-amber-200 bg-amber-50 text-amber-700"
            }
          `}
        >
          {displayValue}
        </span>
      ) : (
        <div
          className={`
            break-words
            text-xs
            ${
              strong
                ? "font-bold text-gray-900"
                : "font-medium text-gray-700"
            }
            ${
              mono
                ? "font-mono tracking-tight"
                : ""
            }
            ${
              accent
                ? "!text-[#5420d8] font-bold"
                : ""
            }
          `}
        >
          {displayValue}
        </div>
      )}
    </div>
  );
}

/* ===============================================================
   MINI STAT
=============================================================== */

function MiniStat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50/60 p-4">
      <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
        {label}
      </div>

      <div className="mt-1 truncate text-xs font-bold text-gray-900">
        {value}
      </div>
    </div>
  );
}

/* ===============================================================
   EMPTY STATE
=============================================================== */

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50 px-4 py-5 text-center">
      <p className="text-xs font-medium text-gray-400">
        {text}
      </p>
    </div>
  );
}