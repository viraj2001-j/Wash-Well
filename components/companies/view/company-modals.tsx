// "use client";

// import { useState } from "react";
// import {
//   Loader2,
//   Power,
//   X,
// } from "lucide-react";

// import type {
//   CompanyDetails,
//   CompanyType,
// } from "./company-types";

// import {
//   FormField,
// } from "./company-ui";

// /* =========================================================
//    EDIT COMPANY MODAL
// ========================================================= */

// export function EditCompanyModal({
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
//     useState(company.address || "");

//   const [city, setCity] =
//     useState(company.city || "");

//   const [country, setCountry] =
//     useState(company.country || "Sri Lanka");

//   const [isActive, setIsActive] =
//     useState(company.isActive);

//   function handleSubmit(
//     event: React.FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     const formData = new FormData();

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

//     if (fileInput?.files?.[0]) {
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

//         {/* HEADER */}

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

//         {/* FORM */}

//         <form
//           onSubmit={handleSubmit}
//           className="max-h-[calc(92vh-145px)] overflow-y-auto"
//         >
//           <div className="grid gap-5 p-6 sm:grid-cols-2">

//             <FormField
//               label="Company Name"
//               required
//             >
//               <input
//                 value={name}
//                 onChange={(e) =>
//                   setName(e.target.value)
//                 }
//                 required
//                 className="input-style"
//               />
//             </FormField>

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

//             <FormField
//               label="Company Type"
//               required
//             >
//               <select
//                 value={typeId}
//                 onChange={(e) =>
//                   setTypeId(e.target.value)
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

//             <FormField label="Status">
//               <select
//                 value={String(isActive)}
//                 onChange={(e) =>
//                   setIsActive(
//                     e.target.value === "true"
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

//             <FormField label="Email">
//               <input
//                 type="email"
//                 value={email}
//                 onChange={(e) =>
//                   setEmail(e.target.value)
//                 }
//                 className="input-style"
//               />
//             </FormField>

//             <FormField label="Phone">
//               <input
//                 value={phone}
//                 onChange={(e) =>
//                   setPhone(e.target.value)
//                 }
//                 className="input-style"
//               />
//             </FormField>

//             <FormField label="City">
//               <input
//                 value={city}
//                 onChange={(e) =>
//                   setCity(e.target.value)
//                 }
//                 className="input-style"
//               />
//             </FormField>

//             <FormField label="Country">
//               <input
//                 value={country}
//                 onChange={(e) =>
//                   setCountry(e.target.value)
//                 }
//                 className="input-style"
//               />
//             </FormField>

//             <div className="sm:col-span-2">
//               <FormField label="Address">
//                 <textarea
//                   value={address}
//                   onChange={(e) =>
//                     setAddress(e.target.value)
//                   }
//                   rows={3}
//                   className="input-style resize-none"
//                 />
//               </FormField>
//             </div>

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

//           {/* FOOTER */}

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
//    STATUS CONFIRM MODAL
// ========================================================= */

// export function StatusConfirmModal({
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

//         <div
//           className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
//             isDeactivating
//               ? "bg-red-50 text-red-600"
//               : "bg-green-50 text-green-600"
//           }`}
//         >
//           <Power className="h-6 w-6" />
//         </div>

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




"use client";

import { useState } from "react";
import {
  Loader2,
  Power,
  X,
} from "lucide-react";

import type {
  CompanyDetails,
  CompanyType,
} from "./company-types";

import {
  FormField,
} from "./company-ui";

/* =========================================================
   EDIT COMPANY MODAL
========================================================= */

export function EditCompanyModal({
  company,
  companyTypes,
  saving,
  onClose,
  onSubmit,
}: {
  company: CompanyDetails;
  companyTypes: CompanyType[];
  saving: boolean;
  onClose: () => void;
  onSubmit: (
    formData: FormData
  ) => void;
}) {
  const [name, setName] =
    useState(company.name);

  const [code, setCode] =
    useState(company.code);

  const [typeId, setTypeId] =
    useState(company.type.id);

  const [email, setEmail] =
    useState(company.email || "");

  const [phone, setPhone] =
    useState(company.phone || "");

  const [address, setAddress] =
    useState(company.address || "");

  const [city, setCity] =
    useState(company.city || "");

  const [country, setCountry] =
    useState(company.country || "Sri Lanka");

  const [isActive, setIsActive] =
    useState(company.isActive);

  function handleSubmit(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const formData = new FormData();

    formData.append(
      "name",
      name.trim()
    );

    formData.append(
      "code",
      code.trim().toUpperCase()
    );

    formData.append(
      "typeId",
      typeId
    );

    formData.append(
      "email",
      email.trim()
    );

    formData.append(
      "phone",
      phone.trim()
    );

    formData.append(
      "address",
      address.trim()
    );

    formData.append(
      "city",
      city.trim()
    );

    formData.append(
      "country",
      country.trim()
    );

    formData.append(
      "isActive",
      String(isActive)
    );

    const fileInput =
      event.currentTarget.elements.namedItem(
        "logo"
      ) as HTMLInputElement | null;

    if (fileInput?.files?.[0]) {
      formData.append(
        "logo",
        fileInput.files[0]
      );
    }

    onSubmit(formData);
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#191621]/30 p-4 backdrop-blur-[3px]">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_20px_60px_rgba(35,20,70,0.16)]">

        {/* HEADER */}

        <div className="flex items-center justify-between border-b border-[#ebe7f2] px-6 py-5">
          <div>
            <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
              Company Management
            </p>

            <h2 className="text-[17px] font-bold tracking-[-0.03em] text-[#17141f]">
              Edit Company
            </h2>

            <p className="mt-1 text-[9px] text-[#aaa5b1]">
              Update company information
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#918b99] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <X
              className="h-4 w-4"
              strokeWidth={1.8}
            />
          </button>
        </div>

        {/* FORM */}

        <form
          onSubmit={handleSubmit}
          className="max-h-[calc(92vh-145px)] overflow-y-auto"
        >
          <div className="grid gap-5 p-6 sm:grid-cols-2">

            <FormField
              label="Company Name"
              required
            >
              <input
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                required
                className="input-style"
              />
            </FormField>

            <FormField
              label="Company Code"
              required
            >
              <input
                value={code}
                onChange={(e) =>
                  setCode(
                    e.target.value.toUpperCase()
                  )
                }
                required
                className="input-style"
              />
            </FormField>

            <FormField
              label="Company Type"
              required
            >
              <select
                value={typeId}
                onChange={(e) =>
                  setTypeId(e.target.value)
                }
                required
                className="input-style"
              >
                <option value="">
                  Select company type
                </option>

                {companyTypes.map(
                  (type) => (
                    <option
                      key={type.id}
                      value={type.id}
                    >
                      {type.name}
                    </option>
                  )
                )}
              </select>
            </FormField>

            <FormField label="Status">
              <select
                value={String(isActive)}
                onChange={(e) =>
                  setIsActive(
                    e.target.value === "true"
                  )
                }
                className="input-style"
              >
                <option value="true">
                  Active
                </option>

                <option value="false">
                  Inactive
                </option>
              </select>
            </FormField>

            <FormField label="Email">
              <input
                type="email"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                className="input-style"
              />
            </FormField>

            <FormField label="Phone">
              <input
                value={phone}
                onChange={(e) =>
                  setPhone(e.target.value)
                }
                className="input-style"
              />
            </FormField>

            <FormField label="City">
              <input
                value={city}
                onChange={(e) =>
                  setCity(e.target.value)
                }
                className="input-style"
              />
            </FormField>

            <FormField label="Country">
              <input
                value={country}
                onChange={(e) =>
                  setCountry(e.target.value)
                }
                className="input-style"
              />
            </FormField>

            <div className="sm:col-span-2">
              <FormField label="Address">
                <textarea
                  value={address}
                  onChange={(e) =>
                    setAddress(e.target.value)
                  }
                  rows={3}
                  className="input-style resize-none"
                />
              </FormField>
            </div>

            <div className="sm:col-span-2">
              <FormField label="Company Logo">
                <input
                  type="file"
                  name="logo"
                  accept="image/jpeg,image/png,image/webp"
                  className="block w-full rounded-[13px] border border-[#e4dfeb] bg-white px-3 py-3 text-[10px] font-medium text-[#635b72] outline-none transition-all duration-200 file:mr-4 file:rounded-full file:border-0 file:bg-[#f1edff] file:px-3.5 file:py-2 file:text-[9px] file:font-semibold file:text-[#5420d8] hover:border-[#bca9ed]"
                />

                <p className="mt-1.5 text-[8px] text-[#aaa5b1]">
                  JPG, PNG or WebP. Maximum 5MB.
                </p>
              </FormField>
            </div>
          </div>

          {/* FOOTER */}

          <div className="flex justify-end gap-3 border-t border-[#ebe7f2] bg-[#faf9fc] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-full border border-[#ddd6ed] bg-white px-5 py-2.5 text-[10px] font-semibold text-[#5420d8] transition-all duration-200 hover:bg-[#f1edff] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-w-[130px] items-center justify-center gap-2 rounded-full bg-[#5420d8] px-5 py-2.5 text-[10px] font-semibold text-white shadow-[0_8px_24px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  strokeWidth={1.8}
                />
              )}

              {saving
                ? "Saving..."
                : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* =========================================================
   STATUS CONFIRM MODAL
========================================================= */

export function StatusConfirmModal({
  company,
  changing,
  onCancel,
  onConfirm,
}: {
  company: CompanyDetails;
  changing: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const isDeactivating =
    company.isActive;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#191621]/30 p-4 backdrop-blur-[3px]">
      <div className="w-full max-w-md overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_20px_60px_rgba(35,20,70,0.16)]">

        <div className="p-6">

          <div
            className={`flex h-11 w-11 items-center justify-center rounded-[13px] ${
              isDeactivating
                ? "bg-[#fff0f2] text-[#d94b5b]"
                : "bg-[#eafaf2] text-[#319d6d]"
            }`}
          >
            <Power
              className="h-[18px] w-[18px]"
              strokeWidth={1.8}
            />
          </div>

          <p className="mt-5 text-[8px] font-bold uppercase tracking-[0.16em] text-[#aaa5b1]">
            Company Status
          </p>

          <h2 className="mt-1 text-[17px] font-bold tracking-[-0.03em] text-[#17141f]">
            {isDeactivating
              ? "Deactivate company?"
              : "Activate company?"}
          </h2>

          <p className="mt-2 text-[10px] leading-5 text-[#918b99]">
            {isDeactivating
              ? `Are you sure you want to deactivate ${company.name}? The company and its existing records will be preserved.`
              : `Are you sure you want to activate ${company.name}? The company will become active again.`}
          </p>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={changing}
              className="rounded-full border border-[#ddd6ed] bg-white px-5 py-2.5 text-[10px] font-semibold text-[#5420d8] transition-all duration-200 hover:bg-[#f1edff] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={changing}
              className={`inline-flex min-w-[120px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[10px] font-semibold text-white transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 ${
                isDeactivating
                  ? "bg-[#d94b5b] shadow-[0_6px_18px_rgba(217,75,91,0.18)] hover:bg-[#c73f4f]"
                  : "bg-[#43c889] shadow-[0_6px_18px_rgba(67,200,137,0.18)] hover:bg-[#35b878]"
              }`}
            >
              {changing && (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin"
                  strokeWidth={1.8}
                />
              )}

              {changing
                ? "Please wait..."
                : isDeactivating
                  ? "Deactivate"
                  : "Activate"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
