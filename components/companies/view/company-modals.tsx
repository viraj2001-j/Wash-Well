// "use client";

// import {
//   AlertCircle,
//   Check,
//   CheckCircle2,
//   Clipboard,
//   Eye,
//   EyeOff,
//   KeyRound,
//   Loader2,
//   Mail,
//   ShieldCheck,
//   UserPlus,
//   X,
//   Building2,
//   Save,
//   Power,
//   PowerOff,
//   Upload,
//   Image as ImageIcon,
//   Trash2,
// } from "lucide-react";

// import {
//   useEffect,
//   useState,
//   type FormEvent,
//   type ChangeEvent,
// } from "react";

// import type {
//   CompanyDetails,
//   CompanyType,
// } from "./company";

// /* =========================================================
//    ADD ADMIN
// ========================================================= */

// // ============================================================
// // COMPANY USER MANAGEMENT - START
// // Add / Update / Delete / Activate / Deactivate
// // ============================================================

// export type AddAdminFormData = {
//   name: string;
//   email: string;
//   username?: string;
//   phone?: string;
//   dob?: string;
//   password: string;
//   role?: string;
// };

// type AddAdminModalProps = {
//   company: CompanyDetails;
//   loading: boolean;
//   temporaryPassword: string | null;
//   onClose: () => void;
//   onSubmit: (
//     data: AddAdminFormData
//   ) => Promise<void>;
// };

// /* =========================================================
//    EDIT COMPANY
// ========================================================= */

// export type EditCompanyFormData = {
//   name: string;
//   code: string;
//   slug: string;
//   typeId: string;
//   email: string;
//   phone: string;
//   address: string;
//   city: string;
//   country: string;

//   /* Existing logo URL */
//   logo: string;

//   /* New uploaded image */
//   logoFile: File | null;
// };

// type EditCompanyModalProps = {
//   company: CompanyDetails;
//   companyTypes: CompanyType[];
//   loading: boolean;
//   onClose: () => void;
//   onSubmit: (
//     data: EditCompanyFormData
//   ) => Promise<void>;
// };

// /* =========================================================
//    STATUS
// ========================================================= */

// type CompanyStatusModalProps = {
//   company: CompanyDetails;
//   loading: boolean;
//   onClose: () => void;
//   onConfirm: (
//     isActive: boolean
//   ) => Promise<void>;
// };

// /* =========================================================
//    ADD ADMIN MODAL
// ========================================================= */

// export function AddAdminModal({
//   company,
//   loading,
//   temporaryPassword,
//   onClose,
//   onSubmit,
// }: AddAdminModalProps) {
//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [username, setUsername] = useState("");
//   const [phone, setPhone] = useState("");
//   const [dob, setDob] = useState("");
//   const [role, setRole] = useState("ADMIN");
//   const [password, setPassword] = useState("");
//   const [showPassword, setShowPassword] = useState(false);
//   const [copied, setCopied] = useState(false);
//   const [copiedUrl, setCopiedUrl] = useState(false);
//   const [localError, setLocalError] = useState("");

//   const baseUrl =
//     process.env.NEXT_PUBLIC_APP_URL ||
//     (typeof window !== "undefined" ? window.location.origin : "");

//   const loginUrl = company.slug
//     ? `${baseUrl}/c/${company.slug}/login`
//     : `${baseUrl}/c/${company.id}/login`;

//   function generatePassword() {
//     const uppercase =
//       "ABCDEFGHJKLMNPQRSTUVWXYZ";

//     const lowercase =
//       "abcdefghijkmnopqrstuvwxyz";

//     const numbers =
//       "23456789";

//     const symbols =
//       "!@#$%&*";

//     const all =
//       uppercase +
//       lowercase +
//       numbers +
//       symbols;

//     function randomChar(chars: string) {
//       return chars[
//         Math.floor(
//           Math.random() * chars.length
//         )
//       ];
//     }

//     let generated =
//       randomChar(uppercase) +
//       randomChar(lowercase) +
//       randomChar(numbers) +
//       randomChar(symbols);

//     while (generated.length < 14) {
//       generated += randomChar(all);
//     }

//     generated = generated
//       .split("")
//       .sort(
//         () => Math.random() - 0.5
//       )
//       .join("");

//     setPassword(generated);
//     setShowPassword(true);
//     setLocalError("");
//   }

//   async function handleSubmit(
//     event: FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     setLocalError("");

//     const cleanName = name.trim();
//     const cleanEmail = email
//       .trim()
//       .toLowerCase();

//     const cleanPassword =
//       password.trim();

//     if (!cleanName) {
//       setLocalError(
//         "Admin name is required."
//       );
//       return;
//     }

//     if (!cleanEmail) {
//       setLocalError(
//         "Admin email is required."
//       );
//       return;
//     }

//     if (!cleanPassword) {
//       setLocalError(
//         "Generate a temporary password before saving the admin."
//       );
//       return;
//     }

//     if (cleanPassword.length < 8) {
//       setLocalError(
//         "Temporary password must contain at least 8 characters."
//       );
//       return;
//     }

//     await onSubmit({
//       name: cleanName,
//       email: cleanEmail,
//       username: username.trim() || undefined,
//       phone: phone.trim() || undefined,
//       dob: dob || undefined,
//       password: cleanPassword,
//       role,
//     });
//   }

//   async function copyPassword() {
//     if (!temporaryPassword) {
//       return;
//     }

//     try {
//       await navigator.clipboard.writeText(
//         temporaryPassword
//       );

//       setCopied(true);

//       setTimeout(() => {
//         setCopied(false);
//       }, 2000);
//     } catch (error) {
//       console.error(
//         "COPY PASSWORD ERROR:",
//         error
//       );

//       setLocalError(
//         "Unable to copy password. Please copy it manually."
//       );
//     }
//   }

//   async function copyCompanyUrl() {
//     try {
//       await navigator.clipboard.writeText(loginUrl);
//       setCopiedUrl(true);
//       setTimeout(() => setCopiedUrl(false), 2000);
//     } catch {
//       setCopiedUrl(false);
//     }
//   }

//   /* =======================================================
//      SUCCESS SCREEN
//   ======================================================= */

//   if (temporaryPassword) {
//     return (
//       <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">
//         <div className="w-full max-w-[470px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

//           <div className="border-b border-[#ebe7f2] px-6 py-5">
//             <div className="flex items-start justify-between gap-4">

//               <div className="flex items-start gap-3">

//                 <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#eafaf2] text-[#319d6d]">
//                   <CheckCircle2
//                     className="h-5 w-5"
//                     strokeWidth={1.8}
//                   />
//                 </div>

//                 <div>
//                   <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#319d6d]">
//                     Admin Created Successfully
//                   </p>

//                   <h2 className="mt-1 text-[17px] font-bold tracking-[-0.025em] text-[#191621]">
//                     Temporary password
//                   </h2>
//                 </div>

//               </div>

//               <button
//                 type="button"
//                 onClick={onClose}
//                 className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8]"
//               >
//                 <X
//                   className="h-4 w-4"
//                   strokeWidth={1.8}
//                 />
//               </button>

//             </div>
//           </div>

//           <div className="px-6 py-6">

//             <div className="rounded-[16px] border border-[#f3dfad] bg-[#fffbef] p-4">
//               <div className="flex gap-3">
//                 <AlertCircle
//                   className="mt-0.5 h-4 w-4 shrink-0 text-[#b78317]"
//                   strokeWidth={1.8}
//                 />

//                 <div>
//                   <p className="text-[10px] font-bold text-[#7d5b0c]">
//                     Save this password now
//                   </p>

//                   <p className="mt-1 text-[9px] leading-5 text-[#9b7b35]">
//                     This temporary password is shown only once.
//                     Make sure the user receives it securely.
//                   </p>
//                 </div>
//               </div>
//             </div>

//             <div className="mt-5 rounded-[16px] border border-[#ebe7f2] bg-[#faf9fc] p-4">
//               <div className="flex items-center gap-3">

//                 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1edff] text-[#5420d8]">
//                   <UserPlus
//                     className="h-4 w-4"
//                     strokeWidth={1.7}
//                   />
//                 </div>

//                 <div className="min-w-0">

//                   <p className="truncate text-[11px] font-bold text-[#302b38]">
//                     {name ||
//                       "Company Administrator"}
//                   </p>

//                   <p className="mt-0.5 flex items-center gap-1.5 truncate text-[9px] text-[#918b99]">
//                     <Mail
//                       className="h-3 w-3"
//                       strokeWidth={1.7}
//                     />

//                     {email}
//                   </p>

//                 </div>
//               </div>
//             </div>

//             <div className="mt-5">

//               <div className="mb-2 flex items-center justify-between">

//                 <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//                   Temporary Password
//                 </label>

//                 <span className="flex items-center gap-1 text-[8px] font-semibold text-[#d94b5b]">
//                   <ShieldCheck
//                     className="h-3 w-3"
//                     strokeWidth={1.8}
//                   />
//                   One-time display
//                 </span>

//               </div>

//               <div className="flex items-center gap-2 rounded-[14px] border border-[#dcd5ea] bg-white p-2">

//                 <div className="flex h-11 min-w-0 flex-1 items-center rounded-[10px] bg-[#f7f5fa] px-4">

//                   <KeyRound
//                     className="mr-3 h-4 w-4 shrink-0 text-[#5420d8]"
//                     strokeWidth={1.7}
//                   />

//                   <code className="truncate text-[13px] font-bold tracking-[0.08em] text-[#302b38]">
//                     {temporaryPassword}
//                   </code>

//                 </div>

//                 <button
//                   type="button"
//                   onClick={copyPassword}
//                   className={`flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] px-4 text-[9px] font-bold transition ${
//                     copied
//                       ? "bg-[#eafaf2] text-[#319d6d]"
//                       : "bg-[#5420d8] text-white hover:bg-[#4216b5]"
//                   }`}
//                 >
//                   {copied ? (
//                     <>
//                       <Check
//                         className="h-3.5 w-3.5"
//                         strokeWidth={2}
//                       />
//                       Copied
//                     </>
//                   ) : (
//                     <>
//                       <Clipboard
//                         className="h-3.5 w-3.5"
//                         strokeWidth={1.8}
//                       />
//                       Copy Password
//                     </>
//                   )}
//                 </button>

//               </div>
//             </div>

//             {/* Company Login URL */}
//             <div className="mt-4">
//               <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//                 Company URL
//               </label>
//               <div className="flex items-center gap-2 rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] p-2.5">
//                 <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#302b38]">
//                   {loginUrl}
//                 </span>
//                 <button
//                   type="button"
//                   onClick={copyCompanyUrl}
//                   className="rounded-lg border border-[#e2ddec] bg-white px-2.5 py-1 text-[8px] font-bold text-[#5420d8] hover:bg-[#f1edff] transition"
//                 >
//                   {copiedUrl ? "Copied" : "Copy URL"}
//                 </button>
//               </div>
//             </div>

//             <div className="mt-5 flex items-center justify-between rounded-[13px] bg-[#f7f5fa] px-4 py-3">

//               <div>
//                 <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
//                   Company
//                 </p>

//                 <p className="mt-1 text-[10px] font-bold text-[#514a5d]">
//                   {company.name}
//                 </p>
//               </div>

//               <div className="rounded-full bg-white px-3 py-1.5 text-[8px] font-bold text-[#5420d8]">
//                 {company.code}
//               </div>

//             </div>

//             {localError && (
//               <p className="mt-3 text-[9px] font-medium text-[#d94b5b]">
//                 {localError}
//               </p>
//             )}

//           </div>

//           <div className="border-t border-[#ebe7f2] bg-[#fcfbfd] px-6 py-4">
//             <button
//               type="button"
//               onClick={onClose}
//               className="flex h-11 w-full items-center justify-center rounded-full bg-[#191621] text-[10px] font-bold text-white transition hover:bg-[#302b38]"
//             >
//               Done
//             </button>
//           </div>

//         </div>
//       </div>
//     );
//   }

// // ============================================================
// // COMPANY USER MANAGEMENT - END
// // ============================================================

//   /* =======================================================
//      CREATE ADMIN SCREEN
//   ======================================================= */

//   return (
//     <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">

//       <div className="w-full max-w-[500px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

//         <div className="border-b border-[#ebe7f2] px-6 py-5">

//           <div className="flex items-start justify-between gap-4">

//             <div className="flex items-start gap-3">

//               <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#f1edff] text-[#5420d8]">
//                 <UserPlus
//                   className="h-5 w-5"
//                   strokeWidth={1.7}
//                 />
//               </div>

//               <div>
//                 <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
//                   Company Administrator
//                 </p>

//                 <h2 className="mt-1 text-[17px] font-bold tracking-[-0.025em] text-[#191621]">
//                   Add new admin
//                 </h2>

//                 <p className="mt-1 text-[9px] text-[#918b99]">
//                   {company.name}
//                 </p>
//               </div>

//             </div>

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
//             >
//               <X
//                 className="h-4 w-4"
//                 strokeWidth={1.8}
//               />
//             </button>

//           </div>

//         </div>

//         <form
//           onSubmit={handleSubmit}
//           className="px-6 py-6"
//         >

//           <div>

//             <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//               Administrator Name
//             </label>

//             <div className="relative">

//               <UserPlus
//                 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
//                 strokeWidth={1.7}
//               />

//               <input
//                 value={name}
//                 onChange={(event) =>
//                   setName(
//                     event.target.value
//                   )
//                 }
//                 disabled={loading}
//                 placeholder="Enter administrator name"
//                 className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-4 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
//               />

//             </div>

//           </div>

//           <div className="mt-4">

//             <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//               Email Address
//             </label>

//             <div className="relative">

//               <Mail
//                 className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
//                 strokeWidth={1.7}
//               />

//               <input
//                 type="email"
//                 value={email}
//                 onChange={(event) =>
//                   setEmail(
//                     event.target.value
//                   )
//                 }
//                 disabled={loading}
//                 placeholder="admin@company.com"
//                 className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-4 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
//               />

//             </div>

//           </div>

//           <div className="mt-4">
//             <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//               Role
//             </label>
//             <select
//               value={role}
//               onChange={(e) => setRole(e.target.value)}
//               disabled={loading}
//               className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] px-4 text-[11px] font-medium text-[#302b38] outline-none transition focus:border-[#5420d8] focus:bg-white"
//             >
//               <option value="ADMIN">Company Admin (ADMIN)</option>
//               <option value="MANAGER">Manager (MANAGER)</option>
//               <option value="CASHIER">Cashier (CASHIER)</option>
//               <option value="STAFF">Staff (STAFF)</option>
//               <option value="INVENTORY">Inventory (INVENTORY)</option>
//             </select>
//           </div>

//           <div className="mt-4">

//             <div className="mb-2 flex items-center justify-between">

//               <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//                 Temporary Password
//               </label>

//               {!password && (
//                 <span className="text-[8px] font-semibold text-[#d94b5b]">
//                   Required
//                 </span>
//               )}

//             </div>

//             <div className="flex gap-2">

//               <div className="relative min-w-0 flex-1">

//                 <KeyRound
//                   className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
//                   strokeWidth={1.7}
//                 />

//                 <input
//                   type={
//                     showPassword
//                       ? "text"
//                       : "password"
//                   }
//                   value={password}
//                   readOnly
//                   disabled={loading}
//                   placeholder="Generate password first"
//                   className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-11 text-[11px] font-semibold tracking-[0.04em] text-[#302b38] outline-none placeholder:text-[#b6b0bb]"
//                 />

//                 {password && (
//                   <button
//                     type="button"
//                     onClick={() =>
//                       setShowPassword(
//                         (value) =>
//                           !value
//                       )
//                     }
//                     className="absolute right-3 top-1/2 -translate-y-1/2 text-[#918b99] hover:text-[#5420d8]"
//                   >
//                     {showPassword ? (
//                       <EyeOff
//                         className="h-4 w-4"
//                         strokeWidth={1.7}
//                       />
//                     ) : (
//                       <Eye
//                         className="h-4 w-4"
//                         strokeWidth={1.7}
//                       />
//                     )}
//                   </button>
//                 )}

//               </div>

//               <button
//                 type="button"
//                 onClick={
//                   generatePassword
//                 }
//                 disabled={loading}
//                 className="h-11 shrink-0 rounded-[13px] bg-[#5420d8] px-4 text-[9px] font-bold text-white shadow-[0_8px_24px_rgba(84,32,216,0.18)] transition hover:bg-[#4216b5] disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 Generate
//               </button>

//             </div>

//             <p className="mt-2 text-[8px] leading-4 text-[#aaa5b1]">
//               Generate a secure temporary password before saving the administrator.
//             </p>

//           </div>

//           {localError && (
//             <div className="mt-4 flex items-start gap-2 rounded-[12px] border border-[#f0d2d7] bg-[#fff5f6] px-3 py-3">

//               <AlertCircle
//                 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d94b5b]"
//                 strokeWidth={1.8}
//               />

//               <p className="text-[9px] leading-4 text-[#c53d4e]">
//                 {localError}
//               </p>

//             </div>
//           )}

//           <div className="mt-5 rounded-[15px] bg-[#f7f5fa] p-4">

//             <div className="flex gap-3">

//               <ShieldCheck
//                 className="mt-0.5 h-4 w-4 shrink-0 text-[#5420d8]"
//                 strokeWidth={1.7}
//               />

//               <div>

//                 <p className="text-[9px] font-bold text-[#514a5d]">
//                   Company-isolated administrator
//                 </p>

//                 <p className="mt-1 text-[8px] leading-4 text-[#918b99]">
//                   This administrator will be assigned only to{" "}
//                   <span className="font-bold text-[#5420d8]">
//                     {company.name}
//                   </span>
//                   . Access to other companies will be denied.
//                 </p>

//               </div>

//             </div>

//           </div>

//           <div className="mt-6 flex gap-3">

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="h-11 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] transition hover:bg-[#f8f6fa] disabled:opacity-50"
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={
//                 loading ||
//                 !password
//               }
//               className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#191621] text-[10px] font-bold text-white shadow-[0_8px_24px_rgba(25,22,33,0.18)] transition hover:bg-[#302b38] disabled:cursor-not-allowed disabled:opacity-40"
//             >

//               {loading ? (
//                 <>
//                   <Loader2
//                     className="h-3.5 w-3.5 animate-spin"
//                     strokeWidth={1.8}
//                   />
//                   Creating...
//                 </>
//               ) : (
//                 <>
//                   <UserPlus
//                     className="h-3.5 w-3.5"
//                     strokeWidth={1.8}
//                   />
//                   Save Admin
//                 </>
//               )}

//             </button>

//           </div>

//         </form>

//       </div>

//     </div>
//   );
// }

// /* =========================================================
//    EDIT COMPANY MODAL
// ========================================================= */

// export function EditCompanyModal({
//   company,
//   companyTypes,
//   loading,
//   onClose,
//   onSubmit,
// }: EditCompanyModalProps) {
//   const [name, setName] =
//     useState(company.name || "");

//   const [code, setCode] =
//     useState(company.code || "");

//   const [slug, setSlug] =
//     useState(company.slug || "");

//   const [typeId, setTypeId] =
//     useState(company.type.id || "");

//   const [email, setEmail] =
//     useState(company.email || "");

//   const [phone, setPhone] =
//     useState(company.phone || "");

//   const [address, setAddress] =
//     useState(company.address || "");

//   const [city, setCity] =
//     useState(company.city || "");

//   const [country, setCountry] =
//     useState(company.country || "");

//   const [logo, setLogo] =
//     useState(company.logo || "");

//   const [logoFile, setLogoFile] =
//     useState<File | null>(null);

//   const [logoPreview, setLogoPreview] =
//     useState<string>(
//       company.logo || ""
//     );

//   const [error, setError] =
//     useState("");

//   /* =======================================================
//      CLEAN OBJECT URL
//   ======================================================= */

//   useEffect(() => {
//     return () => {
//       if (
//         logoPreview.startsWith(
//           "blob:"
//         )
//       ) {
//         URL.revokeObjectURL(
//           logoPreview
//         );
//       }
//     };
//   }, [logoPreview]);

//   /* =======================================================
//      IMAGE SELECT
//   ======================================================= */

//   function handleLogoChange(
//     event: ChangeEvent<HTMLInputElement>
//   ) {
//     const file =
//       event.target.files?.[0];

//     if (!file) {
//       return;
//     }

//     if (!file.type.startsWith("image/")) {
//       setError(
//         "Please select a valid image file."
//       );
//       return;
//     }

//     if (
//       file.size >
//       5 * 1024 * 1024
//     ) {
//       setError(
//         "Image size must be less than 5MB."
//       );
//       return;
//     }

//     setError("");

//     /* Revoke previous preview */
//     if (
//       logoPreview.startsWith("blob:")
//     ) {
//       URL.revokeObjectURL(
//         logoPreview
//       );
//     }

//     const preview =
//       URL.createObjectURL(file);

//     setLogoFile(file);
//     setLogoPreview(preview);

//     /*
//       Important:
//       We do NOT keep the old logo as the
//       active logo when a new image is selected.
//     */
//     setLogo("");
//   }

//   /* =======================================================
//      REMOVE NEW IMAGE
//   ======================================================= */

//   function removeSelectedLogo() {
//     if (
//       logoPreview.startsWith("blob:")
//     ) {
//       URL.revokeObjectURL(
//         logoPreview
//       );
//     }

//     setLogoFile(null);

//     /*
//       Restore current company image
//       if user cancels the new selection.
//     */
//     setLogo(company.logo || "");
//     setLogoPreview(
//       company.logo || ""
//     );
//   }

//   /* =======================================================
//      SUBMIT
//   ======================================================= */

//   async function handleSubmit(
//     event: FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     setError("");

//     if (!name.trim()) {
//       setError(
//         "Company name is required."
//       );
//       return;
//     }

//     if (!code.trim()) {
//       setError(
//         "Company code is required."
//       );
//       return;
//     }

//     if (!slug.trim()) {
//       setError(
//         "Company slug is required."
//       );
//       return;
//     }

//     if (!typeId) {
//       setError(
//         "Company type is required."
//       );
//       return;
//     }

//     await onSubmit({
//       name: name.trim(),
//       code: code
//         .trim()
//         .toUpperCase(),
//       slug: slug
//         .trim()
//         .toLowerCase(),
//       typeId,
//       email: email.trim(),
//       phone: phone.trim(),
//       address: address.trim(),
//       city: city.trim(),
//       country: country.trim(),

//       /*
//         Existing URL is only sent when
//         there is no new image.
//       */
//       logo: logoFile
//         ? ""
//         : logo.trim(),

//       /*
//         Parent/server action should upload
//         this file and replace old logo.
//       */
//       logoFile,
//     });
//   }

//   return (
//     <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#191621]/45 px-4 py-4 backdrop-blur-[6px]">

//       <div className="w-full max-w-[900px] overflow-hidden rounded-[24px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

//         {/* =================================================
//             HEADER
//         ================================================= */}

//         <div className="border-b border-[#ebe7f2] px-6 py-4">

//           <div className="flex items-center justify-between">

//             <div className="flex items-center gap-3">

//               <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8]">
//                 <Building2
//                   className="h-5 w-5"
//                   strokeWidth={1.7}
//                 />
//               </div>

//               <div>

//                 <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
//                   Company Management
//                 </p>

//                 <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.03em] text-[#191621]">
//                   Edit company
//                 </h2>

//                 <p className="mt-0.5 text-[9px] text-[#918b99]">
//                   Update company information
//                 </p>

//               </div>

//             </div>

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
//             >
//               <X
//                 className="h-4 w-4"
//                 strokeWidth={1.8}
//               />
//             </button>

//           </div>

//         </div>

//         {/* =================================================
//             FORM
//         ================================================= */}

//         <form
//           onSubmit={handleSubmit}
//           className="px-6 py-5"
//         >

//           {/* ===============================================
//               3 COLUMNS
//           =============================================== */}

//           <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-3">

//             <Field
//               label="Company Name"
//               value={name}
//               onChange={setName}
//               disabled={loading}
//               placeholder="Company name"
//             />

//             <Field
//               label="Company Code"
//               value={code}
//               onChange={(value) =>
//                 setCode(
//                   value.toUpperCase()
//                 )
//               }
//               disabled={loading}
//               placeholder="COMP001"
//             />

//             <Field
//               label="Company Slug"
//               value={slug}
//               onChange={(value) =>
//                 setSlug(
//                   value
//                     .toLowerCase()
//                     .replace(
//                       /\s+/g,
//                       "-"
//                     )
//                 )
//               }
//               disabled={loading}
//               placeholder="company-slug"
//             />

//             {/* COMPANY TYPE */}

//             <div>

//               <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//                 Company Type
//               </label>

//               <select
//                 value={typeId}
//                 onChange={(event) =>
//                   setTypeId(
//                     event.target.value
//                   )
//                 }
//                 disabled={loading}
//                 className="h-10 w-full rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 text-[11px] font-medium text-[#302b38] outline-none transition focus:border-[#5420d8] focus:bg-white"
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

//             </div>

//             <Field
//               label="Email"
//               value={email}
//               onChange={setEmail}
//               disabled={loading}
//               placeholder="company@email.com"
//               type="email"
//             />

//             <Field
//               label="Phone"
//               value={phone}
//               onChange={setPhone}
//               disabled={loading}
//               placeholder="+94..."
//             />

//             <Field
//               label="City"
//               value={city}
//               onChange={setCity}
//               disabled={loading}
//               placeholder="City"
//             />

//             <Field
//               label="Country"
//               value={country}
//               onChange={setCountry}
//               disabled={loading}
//               placeholder="Country"
//             />

//           </div>

//           {/* =================================================
//               ADDRESS
//           ================================================= */}

//           <div className="mt-3">

//             <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//               Address
//             </label>

//             <textarea
//               value={address}
//               onChange={(event) =>
//                 setAddress(
//                   event.target.value
//                 )
//               }
//               disabled={loading}
//               rows={2}
//               placeholder="Company address"
//               className="w-full resize-none rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 py-2.5 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
//             />

//           </div>

//           {/* =================================================
//               LOGO UPLOAD
//           ================================================= */}

//           <div className="mt-3">

//             <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//               Company Logo
//             </label>

//             <div className="flex items-center gap-3 rounded-[14px] border border-[#e4dfeb] bg-[#fcfbfd] p-2.5">

//               {/* IMAGE PREVIEW */}

//               <div className="relative flex h-[62px] w-[62px] shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-[#e4dfeb] bg-white">

//                 {logoPreview ? (
//                   <img
//                     src={logoPreview}
//                     alt="Company logo preview"
//                     className="h-full w-full object-contain p-1.5"
//                   />
//                 ) : (
//                   <ImageIcon
//                     className="h-5 w-5 text-[#aaa5b1]"
//                     strokeWidth={1.6}
//                   />
//                 )}

//               </div>

//               {/* UPLOAD AREA */}

//               <div className="min-w-0 flex-1">

//                 <p className="text-[10px] font-bold text-[#302b38]">
//                   {logoFile
//                     ? logoFile.name
//                     : "Upload company logo"}
//                 </p>

//                 <p className="mt-0.5 text-[8px] text-[#aaa5b1]">
//                   PNG, JPG, WEBP · Maximum 5MB
//                 </p>

//                 <div className="mt-2 flex items-center gap-2">

//                   <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[#5420d8] px-3 text-[8px] font-bold text-white transition hover:bg-[#4216b5]">

//                     <Upload
//                       className="h-3.5 w-3.5"
//                       strokeWidth={1.8}
//                     />

//                     {logoFile
//                       ? "Change Image"
//                       : "Choose Image"}

//                     <input
//                       type="file"
//                       accept="image/png,image/jpeg,image/webp"
//                       onChange={
//                         handleLogoChange
//                       }
//                       disabled={loading}
//                       className="hidden"
//                     />

//                   </label>

//                   {logoFile && (
//                     <button
//                       type="button"
//                       onClick={
//                         removeSelectedLogo
//                       }
//                       disabled={loading}
//                       className="inline-flex h-8 items-center gap-1.5 rounded-[9px] border border-[#f0d2d7] bg-[#fff5f6] px-3 text-[8px] font-bold text-[#d94b5b] transition hover:bg-[#ffecef]"
//                     >
//                       <Trash2
//                         className="h-3.5 w-3.5"
//                         strokeWidth={1.7}
//                       />

//                       Remove
//                     </button>
//                   )}

//                 </div>

//               </div>

//             </div>

//           </div>

//           {/* =================================================
//               ERROR
//           ================================================= */}

//           {error && (
//             <div className="mt-3 flex items-start gap-2 rounded-[11px] border border-[#f0d2d7] bg-[#fff5f6] px-3 py-2.5">

//               <AlertCircle
//                 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d94b5b]"
//                 strokeWidth={1.8}
//               />

//               <p className="text-[9px] leading-4 text-[#c53d4e]">
//                 {error}
//               </p>

//             </div>
//           )}

//           {/* =================================================
//               FOOTER
//           ================================================= */}

//           <div className="mt-4 flex gap-3">

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="h-10 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] transition hover:bg-[#f8f6fa] disabled:opacity-50"
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               disabled={loading}
//               className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#191621] text-[10px] font-bold text-white transition hover:bg-[#302b38] disabled:opacity-40"
//             >

//               {loading ? (
//                 <>
//                   <Loader2
//                     className="h-3.5 w-3.5 animate-spin"
//                     strokeWidth={1.8}
//                   />
//                   Saving...
//                 </>
//               ) : (
//                 <>
//                   <Save
//                     className="h-3.5 w-3.5"
//                     strokeWidth={1.8}
//                   />
//                   Save Changes
//                 </>
//               )}

//             </button>

//           </div>

//         </form>

//       </div>

//     </div>
//   );
// }

// /* =========================================================
//    FIELD
// ========================================================= */

// function Field({
//   label,
//   value,
//   onChange,
//   disabled,
//   placeholder,
//   type = "text",
// }: {
//   label: string;
//   value: string;
//   onChange: (
//     value: string
//   ) => void;
//   disabled: boolean;
//   placeholder?: string;
//   type?: string;
// }) {
//   return (
//     <div>

//       <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
//         {label}
//       </label>

//       <input
//         type={type}
//         value={value}
//         onChange={(event) =>
//           onChange(
//             event.target.value
//           )
//         }
//         disabled={disabled}
//         placeholder={placeholder}
//         className="h-10 w-full rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white disabled:opacity-60"
//       />

//     </div>
//   );
// }

// /* =========================================================
//    COMPANY STATUS MODAL
// ========================================================= */

// export function CompanyStatusModal({
//   company,
//   loading,
//   onClose,
//   onConfirm,
// }: CompanyStatusModalProps) {
//   const isActive =
//     Boolean(company.isActive);

//   const nextStatus =
//     !isActive;

//   return (
//     <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">

//       <div className="w-full max-w-[430px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

//         {/* HEADER */}

//         <div className="border-b border-[#ebe7f2] px-6 py-5">

//           <div className="flex items-start justify-between">

//             <div className="flex items-start gap-3">

//               <div
//                 className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${
//                   isActive
//                     ? "bg-[#fff1f2] text-[#d94b5b]"
//                     : "bg-[#eafaf2] text-[#319d6d]"
//                 }`}
//               >

//                 {isActive ? (
//                   <PowerOff
//                     className="h-5 w-5"
//                     strokeWidth={1.7}
//                   />
//                 ) : (
//                   <Power
//                     className="h-5 w-5"
//                     strokeWidth={1.7}
//                   />
//                 )}

//               </div>

//               <div>

//                 <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
//                   Company Status
//                 </p>

//                 <h2 className="mt-1 text-[18px] font-bold tracking-[-0.025em] text-[#191621]">
//                   {isActive
//                     ? "Deactivate company"
//                     : "Activate company"}
//                 </h2>

//               </div>

//             </div>

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
//             >
//               <X
//                 className="h-4 w-4"
//                 strokeWidth={1.8}
//               />
//             </button>

//           </div>

//         </div>

//         {/* BODY */}

//         <div className="px-6 py-6">

//           <div className="rounded-[16px] bg-[#f7f5fa] p-4">

//             <div className="flex items-center gap-3">

//               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#5420d8]">
//                 <Building2
//                   className="h-4 w-4"
//                   strokeWidth={1.7}
//                 />
//               </div>

//               <div>

//                 <p className="text-[11px] font-bold text-[#302b38]">
//                   {company.name}
//                 </p>

//                 <p className="mt-1 text-[8px] uppercase tracking-[0.12em] text-[#aaa5b1]">
//                   {company.code}
//                 </p>

//               </div>

//             </div>

//           </div>

//           <p className="mt-5 text-[11px] leading-6 text-[#6f6878]">
//             {isActive
//               ? "Deactivating this company will prevent its users from accessing the company system."
//               : "Activating this company will allow its users to access the company system again."}
//           </p>

//           <div
//             className={`mt-4 rounded-[13px] border px-4 py-3 ${
//               isActive
//                 ? "border-[#f0d2d7] bg-[#fff5f6]"
//                 : "border-[#ccebdd] bg-[#f2fcf7]"
//             }`}
//           >

//             <p
//               className={`text-[9px] font-semibold ${
//                 isActive
//                   ? "text-[#c53d4e]"
//                   : "text-[#319d6d]"
//               }`}
//             >
//               {isActive
//                 ? "Current status: Active"
//                 : "Current status: Inactive"}
//             </p>

//             <p className="mt-1 text-[8px] leading-4 text-[#918b99]">
//               {isActive
//                 ? "You can activate the company again later."
//                 : "You can deactivate the company again later."}
//             </p>

//           </div>

//         </div>

//         {/* FOOTER */}

//         <div className="border-t border-[#ebe7f2] bg-[#fcfbfd] px-6 py-4">

//           <div className="flex gap-3">

//             <button
//               type="button"
//               onClick={onClose}
//               disabled={loading}
//               className="h-11 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] hover:bg-[#f8f6fa] disabled:opacity-50"
//             >
//               Cancel
//             </button>

//             <button
//               type="button"
//               onClick={() =>
//                 void onConfirm(
//                   nextStatus
//                 )
//               }
//               disabled={loading}
//               className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[10px] font-bold text-white disabled:opacity-40 ${
//                 isActive
//                   ? "bg-[#d94b5b] hover:bg-[#c53d4e]"
//                   : "bg-[#319d6d] hover:bg-[#27865b]"
//               }`}
//             >

//               {loading ? (
//                 <>
//                   <Loader2
//                     className="h-3.5 w-3.5 animate-spin"
//                     strokeWidth={1.8}
//                   />
//                   Updating...
//                 </>
//               ) : (
//                 <>
//                   {isActive ? (
//                     <PowerOff
//                       className="h-3.5 w-3.5"
//                       strokeWidth={1.8}
//                     />
//                   ) : (
//                     <Power
//                       className="h-3.5 w-3.5"
//                       strokeWidth={1.8}
//                     />
//                   )}

//                   {isActive
//                     ? "Deactivate"
//                     : "Activate"}
//                 </>
//               )}

//             </button>

//           </div>

//         </div>

//       </div>

//     </div>
//   );
// }



"use client";

import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clipboard,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Mail,
  ShieldCheck,
  UserPlus,
  X,
  Building2,
  Save,
  Power,
  PowerOff,
  Upload,
  Image as ImageIcon,
  Trash2,
} from "lucide-react";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import type {
  CompanyDetails,
  CompanyType,
} from "./company";

/* =========================================================
   ADD ADMIN
========================================================= */

// ============================================================
// COMPANY USER MANAGEMENT - START
// Add / Update / Delete / Activate / Deactivate
// ============================================================

export type AddAdminFormData = {
  name: string;
  email: string;
  username?: string;
  phone?: string;
  dob?: string;
  password: string;
  role?: string;
};

type AddAdminModalProps = {
  company: CompanyDetails;
  loading: boolean;
  temporaryPassword: string | null;
  onClose: () => void;
  onSubmit: (
    data: AddAdminFormData
  ) => Promise<void>;
};

/* =========================================================
   EDIT COMPANY
========================================================= */

export type EditCompanyFormData = {
  name: string;
  code: string;
  slug: string;
  typeId: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;

  /* Existing logo URL */
  logo: string;

  /* New uploaded image */
  logoFile: File | null;
};

type EditCompanyModalProps = {
  company: CompanyDetails;
  companyTypes: CompanyType[];
  loading: boolean;
  onClose: () => void;
  onSubmit: (
    data: EditCompanyFormData
  ) => Promise<void>;
};

/* =========================================================
   STATUS
========================================================= */

type CompanyStatusModalProps = {
  company: CompanyDetails;
  loading: boolean;
  onClose: () => void;
  onConfirm: (
    isActive: boolean
  ) => Promise<void>;
};

/* =========================================================
   ADD ADMIN MODAL
========================================================= */

export function AddAdminModal({
  company,
  loading,
  temporaryPassword,
  onClose,
  onSubmit,
}: AddAdminModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [role, setRole] = useState("ADMIN");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [localError, setLocalError] = useState("");

  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "");

  const loginUrl = company.slug
    ? `${baseUrl}/c/${company.slug}/login`
    : `${baseUrl}/c/${company.id}/login`;

  function generatePassword() {
    const uppercase =
      "ABCDEFGHJKLMNPQRSTUVWXYZ";

    const lowercase =
      "abcdefghijkmnopqrstuvwxyz";

    const numbers =
      "23456789";

    const symbols =
      "!@#$%&*";

    const all =
      uppercase +
      lowercase +
      numbers +
      symbols;

    function randomChar(chars: string) {
      return chars[
        Math.floor(
          Math.random() * chars.length
        )
      ];
    }

    let generated =
      randomChar(uppercase) +
      randomChar(lowercase) +
      randomChar(numbers) +
      randomChar(symbols);

    while (generated.length < 14) {
      generated += randomChar(all);
    }

    generated = generated
      .split("")
      .sort(
        () => Math.random() - 0.5
      )
      .join("");

    setPassword(generated);
    setShowPassword(true);
    setLocalError("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLocalError("");

    const cleanName = name.trim();

    const cleanEmail = email
      .trim()
      .toLowerCase();

    const cleanPassword =
      password.trim();

    if (!cleanName) {
      setLocalError(
        "Admin name is required."
      );
      return;
    }

    if (!cleanEmail) {
      setLocalError(
        "Admin email is required."
      );
      return;
    }

    if (!cleanPassword) {
      setLocalError(
        "Generate a temporary password before saving the admin."
      );
      return;
    }

    if (cleanPassword.length < 8) {
      setLocalError(
        "Temporary password must contain at least 8 characters."
      );
      return;
    }

    await onSubmit({
      name: cleanName,
      email: cleanEmail,
      username:
        username.trim() || undefined,
      phone:
        phone.trim() || undefined,
      dob: dob || undefined,
      password: cleanPassword,
      role,
    });
  }

  async function copyPassword() {
    if (!temporaryPassword) {
      return;
    }

    try {
      await navigator.clipboard.writeText(
        temporaryPassword
      );

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error(
        "COPY PASSWORD ERROR:",
        error
      );

      setLocalError(
        "Unable to copy password. Please copy it manually."
      );
    }
  }

  async function copyCompanyUrl() {
    try {
      await navigator.clipboard.writeText(
        loginUrl
      );

      setCopiedUrl(true);

      setTimeout(
        () => setCopiedUrl(false),
        2000
      );
    } catch {
      setCopiedUrl(false);
    }
  }

  /* =======================================================
     SUCCESS SCREEN
  ======================================================= */

  if (temporaryPassword) {
    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">
        <div className="w-full max-w-[470px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

          <div className="border-b border-[#ebe7f2] px-6 py-5">
            <div className="flex items-start justify-between gap-4">

              <div className="flex items-start gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#eafaf2] text-[#319d6d]">
                  <CheckCircle2
                    className="h-5 w-5"
                    strokeWidth={1.8}
                  />
                </div>

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#319d6d]">
                    Admin Created Successfully
                  </p>

                  <h2 className="mt-1 text-[17px] font-bold tracking-[-0.025em] text-[#191621]">
                    Temporary password
                  </h2>
                </div>

              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8]"
              >
                <X
                  className="h-4 w-4"
                  strokeWidth={1.8}
                />
              </button>

            </div>
          </div>

          <div className="px-6 py-6">

            <div className="rounded-[16px] border border-[#f3dfad] bg-[#fffbef] p-4">
              <div className="flex gap-3">

                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#b78317]"
                  strokeWidth={1.8}
                />

                <div>
                  <p className="text-[10px] font-bold text-[#7d5b0c]">
                    Save this password now
                  </p>

                  <p className="mt-1 text-[9px] leading-5 text-[#9b7b35]">
                    This temporary password is shown only once.
                    Make sure the user receives it securely.
                  </p>
                </div>

              </div>
            </div>

            <div className="mt-5 rounded-[16px] border border-[#ebe7f2] bg-[#faf9fc] p-4">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f1edff] text-[#5420d8]">
                  <UserPlus
                    className="h-4 w-4"
                    strokeWidth={1.7}
                  />
                </div>

                <div className="min-w-0">

                  <p className="truncate text-[11px] font-bold text-[#302b38]">
                    {name ||
                      "Company Administrator"}
                  </p>

                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-[9px] text-[#918b99]">
                    <Mail
                      className="h-3 w-3"
                      strokeWidth={1.7}
                    />

                    {email}
                  </p>

                </div>

              </div>

            </div>

            <div className="mt-5">

              <div className="mb-2 flex items-center justify-between">

                <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                  Temporary Password
                </label>

                <span className="flex items-center gap-1 text-[8px] font-semibold text-[#d94b5b]">
                  <ShieldCheck
                    className="h-3 w-3"
                    strokeWidth={1.8}
                  />
                  One-time display
                </span>

              </div>

              <div className="flex items-center gap-2 rounded-[14px] border border-[#dcd5ea] bg-white p-2">

                <div className="flex h-11 min-w-0 flex-1 items-center rounded-[10px] bg-[#f7f5fa] px-4">

                  <KeyRound
                    className="mr-3 h-4 w-4 shrink-0 text-[#5420d8]"
                    strokeWidth={1.7}
                  />

                  <code className="truncate text-[13px] font-bold tracking-[0.08em] text-[#302b38]">
                    {temporaryPassword}
                  </code>

                </div>

                <button
                  type="button"
                  onClick={copyPassword}
                  className={`flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] px-4 text-[9px] font-bold transition ${
                    copied
                      ? "bg-[#eafaf2] text-[#319d6d]"
                      : "bg-[#5420d8] text-white hover:bg-[#4216b5]"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-3.5 w-3.5"
                        strokeWidth={2}
                      />
                      Copied
                    </>
                  ) : (
                    <>
                      <Clipboard
                        className="h-3.5 w-3.5"
                        strokeWidth={1.8}
                      />
                      Copy Password
                    </>
                  )}
                </button>

              </div>

            </div>

            {/* Company Login URL */}

            <div className="mt-4">

              <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                Company URL
              </label>

              <div className="flex items-center gap-2 rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] p-2.5">

                <span className="min-w-0 flex-1 truncate font-mono text-[10px] text-[#302b38]">
                  {loginUrl}
                </span>

                <button
                  type="button"
                  onClick={copyCompanyUrl}
                  className="rounded-lg border border-[#e2ddec] bg-white px-2.5 py-1 text-[8px] font-bold text-[#5420d8] transition hover:bg-[#f1edff]"
                >
                  {copiedUrl
                    ? "Copied"
                    : "Copy URL"}
                </button>

              </div>

            </div>

            <div className="mt-5 flex items-center justify-between rounded-[13px] bg-[#f7f5fa] px-4 py-3">

              <div>

                <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-[#aaa5b1]">
                  Company
                </p>

                <p className="mt-1 text-[10px] font-bold text-[#514a5d]">
                  {company.name}
                </p>

              </div>

              <div className="rounded-full bg-white px-3 py-1.5 text-[8px] font-bold text-[#5420d8]">
                {company.code}
              </div>

            </div>

            {localError && (
              <p className="mt-3 text-[9px] font-medium text-[#d94b5b]">
                {localError}
              </p>
            )}

          </div>

          <div className="border-t border-[#ebe7f2] bg-[#fcfbfd] px-6 py-4">

            <button
              type="button"
              onClick={onClose}
              className="flex h-11 w-full items-center justify-center rounded-full bg-[#191621] text-[10px] font-bold text-white transition hover:bg-[#302b38]"
            >
              Done
            </button>

          </div>

        </div>
      </div>
    );
  }

  // ============================================================
  // COMPANY USER MANAGEMENT - END
  // ============================================================

  /* =======================================================
     CREATE ADMIN SCREEN
  ======================================================= */

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">

      <div className="w-full max-w-[500px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

        <div className="border-b border-[#ebe7f2] px-6 py-5">

          <div className="flex items-start justify-between gap-4">

            <div className="flex items-start gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#f1edff] text-[#5420d8]">
                <UserPlus
                  className="h-5 w-5"
                  strokeWidth={1.7}
                />
              </div>

              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                  Company Administrator
                </p>

                <h2 className="mt-1 text-[17px] font-bold tracking-[-0.025em] text-[#191621]">
                  Add new admin
                </h2>

                <p className="mt-1 text-[9px] text-[#918b99]">
                  {company.name}
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
            >
              <X
                className="h-4 w-4"
                strokeWidth={1.8}
              />
            </button>

          </div>

        </div>

        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="px-6 py-6"
        >

          {/* =================================================
              ADMIN NAME + EMAIL — SAME ROW
          ================================================= */}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            {/* ADMINISTRATOR NAME */}

            <div>

              <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                Administrator Name
              </label>

              <div className="relative">

                <UserPlus
                  className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
                  strokeWidth={1.7}
                />

                <input
                  value={name}
                  onChange={(event) =>
                    setName(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  placeholder="Enter administrator name"
                  className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-4 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
                />

              </div>

            </div>

            {/* EMAIL ADDRESS */}

            <div>

              <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
                  strokeWidth={1.7}
                />

                <input
                  type="email"
                  value={email}
                  onChange={(event) =>
                    setEmail(
                      event.target.value
                    )
                  }
                  disabled={loading}
                  placeholder="admin@company.com"
                  className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-4 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
                />

              </div>

            </div>

          </div>

          {/* =================================================
              ROLE
          ================================================= */}

          <div className="mt-4">

            <label className="mb-2 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
              Role
            </label>

            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value)
              }
              disabled={loading}
              className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] px-4 text-[11px] font-medium text-[#302b38] outline-none transition focus:border-[#5420d8] focus:bg-white"
            >

              <option value="ADMIN">
                Company Admin (ADMIN)
              </option>

              <option value="MANAGER">
                Manager (MANAGER)
              </option>

              <option value="CASHIER">
                Cashier (CASHIER)
              </option>

              <option value="STAFF">
                Staff (STAFF)
              </option>

              <option value="INVENTORY">
                Inventory (INVENTORY)
              </option>

              <option value="REP">
                Sales Representative (REP)
              </option>

            </select>

          </div>

          {/* =================================================
              TEMPORARY PASSWORD
          ================================================= */}

          <div className="mt-4">

            <div className="mb-2 flex items-center justify-between">

              <label className="text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                Temporary Password
              </label>

              {!password && (
                <span className="text-[8px] font-semibold text-[#d94b5b]">
                  Required
                </span>
              )}

            </div>

            <div className="flex gap-2">

              <div className="relative min-w-0 flex-1">

                <KeyRound
                  className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa5b1]"
                  strokeWidth={1.7}
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  readOnly
                  disabled={loading}
                  placeholder="Generate password first"
                  className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-[#fcfbfd] pl-11 pr-11 text-[11px] font-semibold tracking-[0.04em] text-[#302b38] outline-none placeholder:text-[#b6b0bb]"
                />

                {password && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (value) =>
                          !value
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#918b99] hover:text-[#5420d8]"
                  >
                    {showPassword ? (
                      <EyeOff
                        className="h-4 w-4"
                        strokeWidth={1.7}
                      />
                    ) : (
                      <Eye
                        className="h-4 w-4"
                        strokeWidth={1.7}
                      />
                    )}
                  </button>
                )}

              </div>

              <button
                type="button"
                onClick={
                  generatePassword
                }
                disabled={loading}
                className="h-11 shrink-0 rounded-[13px] bg-[#5420d8] px-4 text-[9px] font-bold text-white shadow-[0_8px_24px_rgba(84,32,216,0.18)] transition hover:bg-[#4216b5] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Generate
              </button>

            </div>

            <p className="mt-2 text-[8px] leading-4 text-[#aaa5b1]">
              Generate a secure temporary password before saving the administrator.
            </p>

          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {localError && (
            <div className="mt-4 flex items-start gap-2 rounded-[12px] border border-[#f0d2d7] bg-[#fff5f6] px-3 py-3">

              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d94b5b]"
                strokeWidth={1.8}
              />

              <p className="text-[9px] leading-4 text-[#c53d4e]">
                {localError}
              </p>

            </div>
          )}

          {/* =================================================
              COMPANY ISOLATION
          ================================================= */}

          <div className="mt-5 rounded-[15px] bg-[#f7f5fa] p-4">

            <div className="flex gap-3">

              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[#5420d8]"
                strokeWidth={1.7}
              />

              <div>

                <p className="text-[9px] font-bold text-[#514a5d]">
                  Company-isolated administrator
                </p>

                <p className="mt-1 text-[8px] leading-4 text-[#918b99]">
                  This administrator will be assigned only to{" "}
                  <span className="font-bold text-[#5420d8]">
                    {company.name}
                  </span>
                  . Access to other companies will be denied.
                </p>

              </div>

            </div>

          </div>

          {/* =================================================
              FOOTER BUTTONS
          ================================================= */}

          <div className="mt-6 flex gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-11 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] transition hover:bg-[#f8f6fa] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                !password
              }
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#191621] text-[10px] font-bold text-white shadow-[0_8px_24px_rgba(25,22,33,0.18)] transition hover:bg-[#302b38] disabled:cursor-not-allowed disabled:opacity-40"
            >

              {loading ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.8}
                  />
                  Creating...
                </>
              ) : (
                <>
                  <UserPlus
                    className="h-3.5 w-3.5"
                    strokeWidth={1.8}
                  />
                  Save Admin
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

/* =========================================================
   EDIT COMPANY MODAL
========================================================= */

export function EditCompanyModal({
  company,
  companyTypes,
  loading,
  onClose,
  onSubmit,
}: EditCompanyModalProps) {
  const [name, setName] =
    useState(company.name || "");

  const [code, setCode] =
    useState(company.code || "");

  const [slug, setSlug] =
    useState(company.slug || "");

  const [typeId, setTypeId] =
    useState(company.type.id || "");

  const [email, setEmail] =
    useState(company.email || "");

  const [phone, setPhone] =
    useState(company.phone || "");

  const [address, setAddress] =
    useState(company.address || "");

  const [city, setCity] =
    useState(company.city || "");

  const [country, setCountry] =
    useState(company.country || "");

  const [logo, setLogo] =
    useState(company.logo || "");

  const [logoFile, setLogoFile] =
    useState<File | null>(null);

  const [logoPreview, setLogoPreview] =
    useState<string>(
      company.logo || ""
    );

  const [error, setError] =
    useState("");

  /* =======================================================
     CLEAN OBJECT URL
  ======================================================= */

  useEffect(() => {
    return () => {
      if (
        logoPreview.startsWith(
          "blob:"
        )
      ) {
        URL.revokeObjectURL(
          logoPreview
        );
      }
    };
  }, [logoPreview]);

  /* =======================================================
     IMAGE SELECT
  ======================================================= */

  function handleLogoChange(
    event: ChangeEvent<HTMLInputElement>
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    if (
      !file.type.startsWith(
        "image/"
      )
    ) {
      setError(
        "Please select a valid image file."
      );
      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Image size must be less than 5MB."
      );
      return;
    }

    setError("");

    if (
      logoPreview.startsWith(
        "blob:"
      )
    ) {
      URL.revokeObjectURL(
        logoPreview
      );
    }

    const preview =
      URL.createObjectURL(file);

    setLogoFile(file);
    setLogoPreview(preview);

    setLogo("");
  }

  /* =======================================================
     REMOVE NEW IMAGE
  ======================================================= */

  function removeSelectedLogo() {
    if (
      logoPreview.startsWith(
        "blob:"
      )
    ) {
      URL.revokeObjectURL(
        logoPreview
      );
    }

    setLogoFile(null);

    setLogo(company.logo || "");

    setLogoPreview(
      company.logo || ""
    );
  }

  /* =======================================================
     SUBMIT
  ======================================================= */

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");

    if (!name.trim()) {
      setError(
        "Company name is required."
      );
      return;
    }

    if (!code.trim()) {
      setError(
        "Company code is required."
      );
      return;
    }

    if (!slug.trim()) {
      setError(
        "Company slug is required."
      );
      return;
    }

    if (!typeId) {
      setError(
        "Company type is required."
      );
      return;
    }

    await onSubmit({
      name: name.trim(),

      code: code
        .trim()
        .toUpperCase(),

      slug: slug
        .trim()
        .toLowerCase(),

      typeId,

      email: email.trim(),

      phone: phone.trim(),

      address: address.trim(),

      city: city.trim(),

      country: country.trim(),

      logo: logoFile
        ? ""
        : logo.trim(),

      logoFile,
    });
  }

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#191621]/45 px-4 py-4 backdrop-blur-[6px]">

      <div className="w-full max-w-[900px] overflow-hidden rounded-[24px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="border-b border-[#ebe7f2] px-6 py-4">

          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8]">

                <Building2
                  className="h-5 w-5"
                  strokeWidth={1.7}
                />

              </div>

              <div>

                <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                  Company Management
                </p>

                <h2 className="mt-0.5 text-[20px] font-bold tracking-[-0.03em] text-[#191621]">
                  Edit company
                </h2>

                <p className="mt-0.5 text-[9px] text-[#918b99]">
                  Update company information
                </p>

              </div>

            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] transition hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
            >
              <X
                className="h-4 w-4"
                strokeWidth={1.8}
              />
            </button>

          </div>

        </div>

        {/* =================================================
            FORM
        ================================================= */}

        <form
          onSubmit={handleSubmit}
          className="px-6 py-5"
        >

          {/* ===============================================
              3 COLUMNS
          =============================================== */}

          <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-3">

            <Field
              label="Company Name"
              value={name}
              onChange={setName}
              disabled={loading}
              placeholder="Company name"
            />

            <Field
              label="Company Code"
              value={code}
              onChange={(value) =>
                setCode(
                  value.toUpperCase()
                )
              }
              disabled={loading}
              placeholder="COMP001"
            />

            <Field
              label="Company Slug"
              value={slug}
              onChange={(value) =>
                setSlug(
                  value
                    .toLowerCase()
                    .replace(
                      /\s+/g,
                      "-"
                    )
                )
              }
              disabled={loading}
              placeholder="company-slug"
            />

            {/* COMPANY TYPE */}

            <div>

              <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
                Company Type
              </label>

              <select
                value={typeId}
                onChange={(event) =>
                  setTypeId(
                    event.target.value
                  )
                }
                disabled={loading}
                className="h-10 w-full rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 text-[11px] font-medium text-[#302b38] outline-none transition focus:border-[#5420d8] focus:bg-white"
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

            </div>

            <Field
              label="Email"
              value={email}
              onChange={setEmail}
              disabled={loading}
              placeholder="company@email.com"
              type="email"
            />

            <Field
              label="Phone"
              value={phone}
              onChange={setPhone}
              disabled={loading}
              placeholder="+94..."
            />

            <Field
              label="City"
              value={city}
              onChange={setCity}
              disabled={loading}
              placeholder="City"
            />

            <Field
              label="Country"
              value={country}
              onChange={setCountry}
              disabled={loading}
              placeholder="Country"
            />

          </div>

          {/* =================================================
              ADDRESS
          ================================================= */}

          <div className="mt-3">

            <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
              Address
            </label>

            <textarea
              value={address}
              onChange={(event) =>
                setAddress(
                  event.target.value
                )
              }
              disabled={loading}
              rows={2}
              placeholder="Company address"
              className="w-full resize-none rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 py-2.5 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white"
            />

          </div>

          {/* =================================================
              LOGO UPLOAD
          ================================================= */}

          <div className="mt-3">

            <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
              Company Logo
            </label>

            <div className="flex items-center gap-3 rounded-[14px] border border-[#e4dfeb] bg-[#fcfbfd] p-2.5">

              {/* IMAGE PREVIEW */}

              <div className="relative flex h-[62px] w-[62px] shrink-0 items-center justify-center overflow-hidden rounded-[11px] border border-[#e4dfeb] bg-white">

                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Company logo preview"
                    className="h-full w-full object-contain p-1.5"
                  />
                ) : (
                  <ImageIcon
                    className="h-5 w-5 text-[#aaa5b1]"
                    strokeWidth={1.6}
                  />
                )}

              </div>

              {/* UPLOAD AREA */}

              <div className="min-w-0 flex-1">

                <p className="text-[10px] font-bold text-[#302b38]">
                  {logoFile
                    ? logoFile.name
                    : "Upload company logo"}
                </p>

                <p className="mt-0.5 text-[8px] text-[#aaa5b1]">
                  PNG, JPG, WEBP · Maximum 5MB
                </p>

                <div className="mt-2 flex items-center gap-2">

                  <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[9px] bg-[#5420d8] px-3 text-[8px] font-bold text-white transition hover:bg-[#4216b5]">

                    <Upload
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                    />

                    {logoFile
                      ? "Change Image"
                      : "Choose Image"}

                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={
                        handleLogoChange
                      }
                      disabled={loading}
                      className="hidden"
                    />

                  </label>

                  {logoFile && (
                    <button
                      type="button"
                      onClick={
                        removeSelectedLogo
                      }
                      disabled={loading}
                      className="inline-flex h-8 items-center gap-1.5 rounded-[9px] border border-[#f0d2d7] bg-[#fff5f6] px-3 text-[8px] font-bold text-[#d94b5b] transition hover:bg-[#ffecef]"
                    >

                      <Trash2
                        className="h-3.5 w-3.5"
                        strokeWidth={1.7}
                      />

                      Remove

                    </button>
                  )}

                </div>

              </div>

            </div>

          </div>

          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="mt-3 flex items-start gap-2 rounded-[11px] border border-[#f0d2d7] bg-[#fff5f6] px-3 py-2.5">

              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d94b5b]"
                strokeWidth={1.8}
              />

              <p className="text-[9px] leading-4 text-[#c53d4e]">
                {error}
              </p>

            </div>
          )}

          {/* =================================================
              FOOTER
          ================================================= */}

          <div className="mt-4 flex gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-10 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] transition hover:bg-[#f8f6fa] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-[#191621] text-[10px] font-bold text-white transition hover:bg-[#302b38] disabled:opacity-40"
            >

              {loading ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.8}
                  />
                  Saving...
                </>
              ) : (
                <>
                  <Save
                    className="h-3.5 w-3.5"
                    strokeWidth={1.8}
                  />
                  Save Changes
                </>
              )}

            </button>

          </div>

        </form>

      </div>

    </div>
  );
}

/* =========================================================
   FIELD
========================================================= */

function Field({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (
    value: string
  ) => void;
  disabled: boolean;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>

      <label className="mb-1.5 block text-[9px] font-bold uppercase tracking-[0.12em] text-[#777080]">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(event) =>
          onChange(
            event.target.value
          )
        }
        disabled={disabled}
        placeholder={placeholder}
        className="h-10 w-full rounded-[12px] border border-[#e4dfeb] bg-[#fcfbfd] px-3 text-[11px] font-medium text-[#302b38] outline-none transition placeholder:text-[#b6b0bb] focus:border-[#5420d8] focus:bg-white disabled:opacity-60"
      />

    </div>
  );
}

/* =========================================================
   COMPANY STATUS MODAL
========================================================= */

export function CompanyStatusModal({
  company,
  loading,
  onClose,
  onConfirm,
}: CompanyStatusModalProps) {
  const isActive =
    Boolean(company.isActive);

  const nextStatus =
    !isActive;

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#191621]/45 px-4 backdrop-blur-[6px]">

      <div className="w-full max-w-[430px] overflow-hidden rounded-[26px] border border-[#ebe7f2] bg-white shadow-[0_30px_100px_rgba(25,22,33,0.20)]">

        {/* HEADER */}

        <div className="border-b border-[#ebe7f2] px-6 py-5">

          <div className="flex items-start justify-between">

            <div className="flex items-start gap-3">

              <div
                className={`flex h-11 w-11 items-center justify-center rounded-[14px] ${
                  isActive
                    ? "bg-[#fff1f2] text-[#d94b5b]"
                    : "bg-[#eafaf2] text-[#319d6d]"
                }`}
              >

                {isActive ? (
                  <PowerOff
                    className="h-5 w-5"
                    strokeWidth={1.7}
                  />
                ) : (
                  <Power
                    className="h-5 w-5"
                    strokeWidth={1.7}
                  />
                )}

              </div>

              <div>

                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                  Company Status
                </p>

                <h2 className="mt-1 text-[18px] font-bold tracking-[-0.025em] text-[#191621]">
                  {isActive
                    ? "Deactivate company"
                    : "Activate company"}
                </h2>

              </div>

            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f7f4ff] text-[#777080] hover:bg-[#eee8ff] hover:text-[#5420d8] disabled:opacity-50"
            >
              <X
                className="h-4 w-4"
                strokeWidth={1.8}
              />
            </button>

          </div>

        </div>

        {/* BODY */}

        <div className="px-6 py-6">

          <div className="rounded-[16px] bg-[#f7f5fa] p-4">

            <div className="flex items-center gap-3">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#5420d8]">
                <Building2
                  className="h-4 w-4"
                  strokeWidth={1.7}
                />
              </div>

              <div>

                <p className="text-[11px] font-bold text-[#302b38]">
                  {company.name}
                </p>

                <p className="mt-1 text-[8px] uppercase tracking-[0.12em] text-[#aaa5b1]">
                  {company.code}
                </p>

              </div>

            </div>

          </div>

          <p className="mt-5 text-[11px] leading-6 text-[#6f6878]">
            {isActive
              ? "Deactivating this company will prevent its users from accessing the company system."
              : "Activating this company will allow its users to access the company system again."}
          </p>

          <div
            className={`mt-4 rounded-[13px] border px-4 py-3 ${
              isActive
                ? "border-[#f0d2d7] bg-[#fff5f6]"
                : "border-[#ccebdd] bg-[#f2fcf7]"
            }`}
          >

            <p
              className={`text-[9px] font-semibold ${
                isActive
                  ? "text-[#c53d4e]"
                  : "text-[#319d6d]"
              }`}
            >
              {isActive
                ? "Current status: Active"
                : "Current status: Inactive"}
            </p>

            <p className="mt-1 text-[8px] leading-4 text-[#918b99]">
              {isActive
                ? "You can activate the company again later."
                : "You can deactivate the company again later."}
            </p>

          </div>

        </div>

        {/* FOOTER */}

        <div className="border-t border-[#ebe7f2] bg-[#fcfbfd] px-6 py-4">

          <div className="flex gap-3">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="h-11 flex-1 rounded-full border border-[#e4dfeb] bg-white text-[10px] font-semibold text-[#5b5365] hover:bg-[#f8f6fa] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() =>
                void onConfirm(
                  nextStatus
                )
              }
              disabled={loading}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-full text-[10px] font-bold text-white disabled:opacity-40 ${
                isActive
                  ? "bg-[#d94b5b] hover:bg-[#c53d4e]"
                  : "bg-[#319d6d] hover:bg-[#27865b]"
              }`}
            >

              {loading ? (
                <>
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    strokeWidth={1.8}
                  />
                  Updating...
                </>
              ) : (
                <>
                  {isActive ? (
                    <PowerOff
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                    />
                  ) : (
                    <Power
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                    />
                  )}

                  {isActive
                    ? "Deactivate"
                    : "Activate"}
                </>
              )}

            </button>

          </div>

        </div>

      </div>

    </div>
  );
}