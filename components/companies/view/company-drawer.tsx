// "use client";

// import {
//   Building2,
//   Mail,
//   MapPin,
//   Pencil,
//   Phone,
//   Power,
//   ShieldCheck,
//   UserRound,
//   Users,
//   X,
//   XCircle,
//   Loader2,
// } from "lucide-react";

// import type {
//   CompanyDetails,
// } from "./company-types";

// import {
//   DrawerSection,
//   DetailItem,
//   SmallInfo,
//   SmallStat,
// } from "./company-ui";

// type Props = {
//   selectedCompanyId: string | null;
//   selectedCompany: CompanyDetails | null;

//   loadingDetails: boolean;
//   detailsError: string;

//   onClose: () => void;
//   onEdit: () => void;
//   onStatus: () => void;
// };

// export default function CompanyDrawer({
//   selectedCompanyId,
//   selectedCompany,
//   loadingDetails,
//   detailsError,
//   onClose,
//   onEdit,
//   onStatus,
// }: Props) {
//   return (
//     <>
//       {/* OVERLAY */}

//       {selectedCompanyId && (
//         <div
//           className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]"
//           onClick={onClose}
//         />
//       )}

//       {/* DRAWER */}

//       <aside
//         className={`fixed right-0 top-0 z-50 flex h-screen w-full flex-col border-l border-gray-200 bg-white shadow-2xl transition-transform duration-300 sm:w-[520px] ${
//           selectedCompanyId
//             ? "translate-x-0"
//             : "translate-x-full"
//         }`}
//       >
//         {/* HEADER */}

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
//             onClick={onClose}
//             className="flex h-9 w-9 items-center justify-center rounded-xl text-gray-400 transition hover:bg-gray-100 hover:text-gray-900"
//           >
//             <X className="h-5 w-5" />
//           </button>
//         </div>

//         {/* CONTENT */}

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
//               company={selectedCompany}
//               onEdit={onEdit}
//               onStatus={onStatus}
//             />
//           ) : null}
//         </div>
//       </aside>
//     </>
//   );
// }

// /* =========================================================
//    DRAWER CONTENT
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
//       new Date(company.createdAt)
//     );

//   return (
//     <div>
//       {/* IDENTITY */}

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

//         {/* ACTIONS */}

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

//       {/* CONTACT */}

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
//             value={company.email}
//           />

//           <DetailItem
//             icon={
//               <Phone className="h-4 w-4" />
//             }
//             label="Phone"
//             value={company.phone}
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="Address"
//             value={company.address}
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="City"
//             value={company.city}
//           />

//           <DetailItem
//             icon={
//               <MapPin className="h-4 w-4" />
//             }
//             label="Country"
//             value={company.country}
//           />
//         </div>
//       </DrawerSection>

//       {/* COMPANY INFO */}

//       <DrawerSection
//         title="Company Information"
//         description="Business and platform information"
//       >
//         <div className="grid grid-cols-2 gap-3">
//           <SmallInfo
//             label="Company Code"
//             value={company.code}
//           />

//           <SmallInfo
//             label="Business Type"
//             value={company.type.name}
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
//             value={createdDate}
//           />
//         </div>
//       </DrawerSection>

//       {/* USERS */}

//       <DrawerSection
//         title="Company Users"
//         description={`${company.users?.length || 0} assigned users`}
//         right={
//           <div className="flex h-8 min-w-8 items-center justify-center rounded-lg bg-gray-100 px-2 text-xs font-semibold text-gray-700">
//             {company.users?.length || 0}
//           </div>
//         }
//       >
//         {!company.users ||
//         company.users.length === 0 ? (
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
//                   key={companyUser.id}
//                   className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-gray-50/70 p-3"
//                 >
//                   <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gray-500 shadow-sm">
//                     <UserRound className="h-4 w-4" />
//                   </div>

//                   <div className="min-w-0 flex-1">
//                     <p className="truncate text-sm font-semibold text-gray-900">
//                       {companyUser.user.name ||
//                         "Unnamed User"}
//                     </p>

//                     <p className="truncate text-xs text-gray-500">
//                       {companyUser.user.email}
//                     </p>
//                   </div>

//                   <div className="text-right">
//                     <span className="block rounded-lg bg-white px-2 py-1 text-[10px] font-semibold text-gray-600 shadow-sm">
//                       {companyUser.role}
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

//       {/* OVERVIEW */}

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
//             value={company._count.users}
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



"use client";

import {
  Building2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Power,
  ShieldCheck,
  UserRound,
  Users,
  X,
  XCircle,
  Loader2,
} from "lucide-react";

import type {
  CompanyDetails,
} from "./company-types";

import {
  DrawerSection,
  DetailItem,
  SmallInfo,
  SmallStat,
} from "./company-ui";

type Props = {
  selectedCompanyId: string | null;
  selectedCompany: CompanyDetails | null;

  loadingDetails: boolean;
  detailsError: string;

  onClose: () => void;
  onEdit: () => void;
  onStatus: () => void;
};

export default function CompanyDrawer({
  selectedCompanyId,
  selectedCompany,
  loadingDetails,
  detailsError,
  onClose,
  onEdit,
  onStatus,
}: Props) {
  return (
    <>
      {/* OVERLAY */}

      {selectedCompanyId && (
        <div
          className="fixed inset-0 z-40 bg-[#191621]/20 backdrop-blur-[3px]"
          onClick={onClose}
        />
      )}

      {/* DRAWER */}

      <aside
        className={`fixed right-0 top-0 z-50 flex h-screen w-full flex-col border-l border-[#ebe7f2] bg-white shadow-[-12px_0_40px_rgba(35,20,70,0.08)] transition-transform duration-300 sm:w-[520px] ${
          selectedCompanyId
            ? "translate-x-0"
            : "translate-x-full"
        }`}
      >
        {/* HEADER */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#ebe7f2] bg-white px-6 py-5">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              Company Details
            </p>

            <p className="mt-1 text-[10px] text-[#918b99]">
              Complete company information
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition-all duration-200 hover:bg-[#eee8ff] hover:text-[#5420d8]"
          >
            <X
              className="h-[17px] w-[17px]"
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* CONTENT */}

        <div className="min-h-0 flex-1 overflow-y-auto bg-[#fdfcfe]">
          {loadingDetails ? (
            <div className="flex h-full items-center justify-center">
              <div className="flex items-center gap-3 text-[11px] font-medium text-[#918b99]">
                <Loader2
                  className="h-4 w-4 animate-spin text-[#5420d8]"
                  strokeWidth={1.8}
                />
                Loading company...
              </div>
            </div>
          ) : detailsError ? (
            <div className="flex h-full items-center justify-center px-8 text-center">
              <div>
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#fff0f2] text-[#d94b5b]">
                  <XCircle
                    className="h-5 w-5"
                    strokeWidth={1.7}
                  />
                </div>

                <h3 className="mt-4 text-[12px] font-bold text-[#27222f]">
                  Unable to load company
                </h3>

                <p className="mt-2 text-[10px] leading-5 text-[#918b99]">
                  {detailsError}
                </p>
              </div>
            </div>
          ) : selectedCompany ? (
            <CompanyDrawerContent
              company={selectedCompany}
              onEdit={onEdit}
              onStatus={onStatus}
            />
          ) : null}
        </div>
      </aside>
    </>
  );
}

/* =========================================================
   DRAWER CONTENT
========================================================= */

function CompanyDrawerContent({
  company,
  onEdit,
  onStatus,
}: {
  company: CompanyDetails;
  onEdit: () => void;
  onStatus: () => void;
}) {
  const createdDate =
    new Intl.DateTimeFormat(
      "en-US",
      {
        dateStyle: "medium",
      }
    ).format(
      new Date(company.createdAt)
    );

  return (
    <div>
      {/* IDENTITY */}

      <div className="border-b border-[#ebe7f2] bg-white px-6 py-6">
        <div className="flex items-start gap-4">
          {company.logo ? (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-[#ebe7f2] bg-[#faf9fc]">
              <img
                src={company.logo}
                alt={company.name}
                className="h-full w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[16px] bg-[#f1edff] text-[#5420d8]">
              <Building2
                className="h-7 w-7"
                strokeWidth={1.6}
              />
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[19px] font-bold tracking-[-0.035em] text-[#191621]">
                {company.name}
              </h2>

              {company.isActive ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eafaf2] px-2.5 py-1 text-[9px] font-bold text-[#319d6d]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#43c889] shadow-[0_0_7px_rgba(67,200,137,0.35)]" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f1eff4] px-2.5 py-1 text-[9px] font-bold text-[#918b99]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#aaa5b1]" />
                  Inactive
                </span>
              )}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-[#918b99]">
              <span className="font-semibold text-[#514a5d]">
                {company.code}
              </span>

              <span className="text-[#d1cbd8]">
                •
              </span>

              <span>
                {company.type.name}
              </span>
            </div>
          </div>
        </div>

        {/* ACTIONS */}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={onEdit}
            className="flex h-10 items-center justify-center gap-2 rounded-full bg-[#5420d8] text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5]"
          >
            <Pencil
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
            />
            Edit Company
          </button>

          <button
            onClick={onStatus}
            className={`flex h-10 items-center justify-center gap-2 rounded-full text-[10px] font-semibold transition-all duration-200 ${
              company.isActive
                ? "border border-[#f0d2d7] bg-[#fff5f6] text-[#d94b5b] hover:bg-[#ffedf0]"
                : "border border-[#ccebdc] bg-[#effbf5] text-[#319d6d] hover:bg-[#e5f8ef]"
            }`}
          >
            <Power
              className="h-3.5 w-3.5"
              strokeWidth={1.8}
            />

            {company.isActive
              ? "Deactivate"
              : "Activate"}
          </button>
        </div>
      </div>

      {/* CONTACT */}

      <DrawerSection
        title="Contact Information"
        description="Company contact details"
      >
        <div className="space-y-4">
          <DetailItem
            icon={
              <Mail
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Email"
            value={company.email}
          />

          <DetailItem
            icon={
              <Phone
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Phone"
            value={company.phone}
          />

          <DetailItem
            icon={
              <MapPin
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Address"
            value={company.address}
          />

          <DetailItem
            icon={
              <MapPin
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="City"
            value={company.city}
          />

          <DetailItem
            icon={
              <MapPin
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Country"
            value={company.country}
          />
        </div>
      </DrawerSection>

      {/* COMPANY INFO */}

      <DrawerSection
        title="Company Information"
        description="Business and platform information"
      >
        <div className="grid grid-cols-2 gap-3">
          <SmallInfo
            label="Company Code"
            value={company.code}
          />

          <SmallInfo
            label="Business Type"
            value={company.type.name}
          />

          <SmallInfo
            label="Status"
            value={
              company.isActive
                ? "Active"
                : "Inactive"
            }
          />

          <SmallInfo
            label="Created"
            value={createdDate}
          />
        </div>
      </DrawerSection>

      {/* USERS */}

      <DrawerSection
        title="Company Users"
        description={`${company.users?.length || 0} assigned users`}
        right={
          <div className="flex h-8 min-w-8 items-center justify-center rounded-full bg-[#f1edff] px-2 text-[9px] font-bold text-[#5420d8]">
            {company.users?.length || 0}
          </div>
        }
      >
        {!company.users ||
        company.users.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-[#e4dfeb] bg-[#fcfbfd] px-5 py-8 text-center">
            <UserRound
              className="mx-auto h-7 w-7 text-[#c8c2d0]"
              strokeWidth={1.6}
            />

            <p className="mt-3 text-[10px] font-semibold text-[#5b5365]">
              No users assigned
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {company.users.map(
              (companyUser) => (
                <div
                  key={companyUser.id}
                  className="flex items-center gap-3 rounded-[15px] border border-[#ebe7f2] bg-white p-3 shadow-[0_3px_14px_rgba(35,20,70,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_7px_20px_rgba(35,20,70,0.06)]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f1edff] text-[#5420d8]">
                    <UserRound
                      className="h-4 w-4"
                      strokeWidth={1.7}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[10px] font-bold text-[#302b38]">
                      {companyUser.user.name ||
                        "Unnamed User"}
                    </p>

                    <p className="mt-0.5 truncate text-[9px] text-[#918b99]">
                      {companyUser.user.email}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="block rounded-full border border-[#ebe7f2] bg-[#faf9fc] px-2 py-1 text-[8px] font-semibold text-[#5b5365]">
                      {companyUser.role}
                    </span>

                    <span
                      className={`mt-1 block text-[8px] font-semibold ${
                        companyUser.isActive
                          ? "text-[#43a978]"
                          : "text-[#aaa5b1]"
                      }`}
                    >
                      {companyUser.isActive
                        ? "Active"
                        : "Inactive"}
                    </span>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </DrawerSection>

      {/* OVERVIEW */}

      <DrawerSection
        title="Overview"
        description="Current company statistics"
      >
        <div className="grid grid-cols-2 gap-3">
          <SmallStat
            icon={
              <Users
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Users"
            value={company._count.users}
          />

          <SmallStat
            icon={
              <ShieldCheck
                className="h-4 w-4"
                strokeWidth={1.7}
              />
            }
            label="Status"
            value={
              company.isActive
                ? "Active"
                : "Inactive"
            }
          />
        </div>
      </DrawerSection>
    </div>
  );
}
