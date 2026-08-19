// "use client";

// import { useEffect, useState } from "react";
// import {
//   X,
//   Route as RouteIcon,
//   User,
//   Users,
//   MapPin,
//   Calendar,
//   Pencil,
//   Power,
//   Trash2,
//   Loader2,
//   ShoppingBag,
//   Clock,
//   Building,
//   CheckCircle2,
// } from "lucide-react";

// type Props = {
//   companySlug: string;
//   routeId: string | null;
//   routeData?: any;
//   onClose: () => void;
//   onUpdate: (route: any) => void;
//   onToggleStatus: (route: any) => void;
//   onDelete: (route: any) => void;
// };

// export function RouteViewDrawer({
//   companySlug,
//   routeId,
//   routeData,
//   onClose,
//   onUpdate,
//   onToggleStatus,
//   onDelete,
// }: Props) {
//   const [route, setRoute] = useState<any | null>(routeData || null);
//   const [loading, setLoading] = useState<boolean>(false);
//   const [error, setError] = useState<string>("");

//   useEffect(() => {
//     if (routeData) {
//       setRoute(routeData);
//     }
//   }, [routeData]);

//   useEffect(() => {
//     if (!routeId) {
//       setRoute(null);
//       return;
//     }

//     async function fetchRouteDetails() {
//       if (!routeData) {
//         setLoading(true);
//       }
//       setError("");
//       try {
//         const res = await fetch(`/api/company/${encodeURIComponent(companySlug)}/routes/${routeId}`);
//         const data = await res.json();
//         if (!res.ok || !data.success) {
//           throw new Error(data.error || "Unable to load route details.");
//         }
//         setRoute(data.route);
//       } catch (err) {
//         if (!routeData) {
//           setError(err instanceof Error ? err.message : "Error fetching details.");
//         }
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchRouteDetails();
//   }, [companySlug, routeId, routeData]);

//   if (!routeId) return null;

//   const primaryRep = route?.primaryRep;
//   const backupRep = route?.backupRep;
//   const driver = route?.userRoutes?.[0]?.user;
//   const customers = route?.routeCustomers || [];
//   const isActive = route?.status === "ACTIVE";

//   return (
//     <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity">
//       <div className="w-full max-w-md sm:max-w-lg lg:w-[460px] bg-white shadow-2xl flex flex-col h-full border-l border-[#ebe7f2]">
//         {/* Drawer Fixed Header */}
//         <div className="flex items-center justify-between border-b border-[#f1edff] px-5 py-4 bg-[#faf9fc] shrink-0">
//           <div className="flex items-center gap-3">
//             <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5420d8] text-white font-bold text-sm shadow-xs">
//               <RouteIcon className="h-5 w-5" />
//             </div>
//             <div>
//               <div className="flex items-center gap-1.5 flex-wrap">
//                 <h3 className="text-sm font-bold text-[#17141f]">
//                   <span className="font-mono text-[#5420d8] mr-1">{route?.code}</span>
//                   {route?.name || "Unnamed Route"}
//                 </h3>
//                 <span
//                   className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
//                     isActive
//                       ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
//                       : "bg-red-50 text-red-700 border border-red-200"
//                   }`}
//                 >
//                   {isActive ? "ACTIVE" : "INACTIVE"}
//                 </span>
//               </div>
//               <p className="text-xs text-gray-500 mt-0.5">
//                 {[route?.area, route?.district].filter(Boolean).join(" • ") || "No area specified"}
//               </p>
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
//             <p className="text-xs font-semibold">Loading route details...</p>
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
//             {/* ACTION BUTTONS — DIRECTLY ABOVE ROUTE DETAILS */}
//             <div className="flex items-center gap-2 pb-1">
//               <button
//                 type="button"
//                 onClick={() => onUpdate(route)}
//                 className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#5420d8] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#4216b5] transition"
//               >
//                 <Pencil className="h-3.5 w-3.5" />
//                 Edit
//               </button>

//               <button
//                 type="button"
//                 onClick={() => onToggleStatus(route)}
//                 className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-xs transition ${
//                   isActive ? "bg-amber-600 hover:bg-amber-700" : "bg-emerald-600 hover:bg-emerald-700"
//                 }`}
//               >
//                 <Power className="h-3.5 w-3.5" />
//                 {isActive ? "Inactivate" : "Activate"}
//               </button>

//               <button
//                 type="button"
//                 onClick={() => onDelete(route)}
//                 className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-red-700 transition"
//               >
//                 <Trash2 className="h-3.5 w-3.5" />
//                 Delete
//               </button>
//             </div>

//             {/* 1. Route Details */}
//             <div className="space-y-3">
//               <div className="flex items-center gap-2 border-b border-[#f1edff] pb-2 text-xs font-bold text-[#17141f]">
//                 <MapPin className="h-4 w-4 text-[#5420d8]" />
//                 Route & Location Details
//               </div>
//               <div className="grid grid-cols-2 gap-3 text-xs">
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Route Code
//                   </span>
//                   <span className="font-mono font-bold text-[#5420d8]">{route?.code}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Route Name
//                   </span>
//                   <span className="font-semibold text-gray-800">{route?.name}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Area / Zone
//                   </span>
//                   <span className="text-gray-800">{route?.area || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     District
//                   </span>
//                   <span className="text-gray-800">{route?.district || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Province / State
//                   </span>
//                   <span className="text-gray-800">{route?.province || "—"}</span>
//                 </div>
//                 <div>
//                   <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                     Status
//                   </span>
//                   <span className="font-semibold text-gray-800">{route?.status}</span>
//                 </div>
//                 {route?.description && (
//                   <div className="col-span-2">
//                     <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider block">
//                       Description / Notes
//                     </span>
//                     <p className="text-gray-700 bg-gray-50 p-2.5 rounded-xl border border-gray-200 mt-1">
//                       {route.description}
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }




"use client";

import { useEffect, useState } from "react";
import {
  X,
  Route as RouteIcon,
  User,
  Users,
  MapPin,
  Calendar,
  Pencil,
  Power,
  Trash2,
  Loader2,
  ShoppingBag,
  Clock,
  Building,
  CheckCircle2,
} from "lucide-react";

type Props = {
  companySlug: string;
  routeId: string | null;
  routeData?: any;
  onClose: () => void;
  onUpdate: (route: any) => void;
  onToggleStatus: (route: any) => void;
  onDelete: (route: any) => void;
};

export function RouteViewDrawer({
  companySlug,
  routeId,
  routeData,
  onClose,
  onUpdate,
  onToggleStatus,
  onDelete,
}: Props) {
  const [route, setRoute] = useState<any | null>(routeData || null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    if (routeData) {
      setRoute(routeData);
    }
  }, [routeData]);

  useEffect(() => {
    if (!routeId) {
      setRoute(null);
      return;
    }

    async function fetchRouteDetails() {
      if (!routeData) {
        setLoading(true);
      }
      setError("");
      try {
        const res = await fetch(`/api/company/${encodeURIComponent(companySlug)}/routes/${routeId}`);
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Unable to load route details.");
        }
        setRoute(data.route);
      } catch (err) {
        if (!routeData) {
          setError(err instanceof Error ? err.message : "Error fetching details.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchRouteDetails();
  }, [companySlug, routeId, routeData]);

  if (!routeId) return null;

  const primaryRep = route?.primaryRep;
  const backupRep = route?.backupRep;
  const driver = route?.userRoutes?.[0]?.user;
  const customers = route?.routeCustomers || [];
  const isActive = route?.status === "ACTIVE";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs transition-opacity">
      <div className="w-full max-w-md sm:max-w-lg bg-white shadow-2xl flex flex-col h-full border-l border-[#ebe7f2]">
        {/* Drawer Fixed Header */}
        <div className="flex items-center justify-between border-b border-[#f1edff] px-6 py-5 bg-white shrink-0">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5420d8]">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#f1edff]">
              <RouteIcon className="h-4 w-4" />
            </div>
            <span>Route Details</span>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Loading / Error state */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-gray-500">
            <Loader2 className="h-8 w-8 animate-spin text-[#5420d8] mb-2" />
            <p className="text-xs font-semibold">Loading route details...</p>
          </div>
        ) : error ? (
          <div className="flex-1 p-6">
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs font-medium text-red-700">
              {error}
            </div>
          </div>
        ) : (
          /* Scrollable Content Body */
          <div className="flex-1 overflow-y-auto bg-white">
            <div className="space-y-8 p-6">
              {/* Top Profile / Header Section */}
              <div className="space-y-5">
                <div className="flex items-start justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#5420d8] text-white text-xl font-bold shadow-sm">
                      <RouteIcon className="h-8 w-8" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-xl font-bold text-gray-900">
                          {route?.name || "Unnamed Route"}
                        </h2>

                        <span
                          className={`
                            flex items-center gap-1.5
                            rounded-full
                            px-3 py-1
                            text-[11px]
                            font-bold
                            ${
                              isActive
                                ? "bg-emerald-50 text-emerald-600"
                                : "bg-red-50 text-red-600"
                            }
                          `}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-red-500"}`} />
                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-[#5420d8]">
                          {route?.code}
                        </span>
                        <span className="text-gray-300">•</span>
                        <span className="text-xs text-gray-500 truncate">
                          {[route?.area, route?.district].filter(Boolean).join(" • ") || "No area specified"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* ACTION BUTTONS */}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdate(route)}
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
                    onClick={() => onToggleStatus(route)}
                    className={`
                      flex flex-1 items-center justify-center gap-2
                      rounded-full
                      px-4 py-3
                      text-xs font-bold
                      shadow-sm
                      transition
                      ${
                        isActive
                          ? "border border-red-200 bg-red-50/50 text-red-600 hover:bg-red-100/50"
                          : "border border-emerald-200 bg-emerald-50/50 text-emerald-600 hover:bg-emerald-100/50"
                      }
                    `}
                  >
                    <Power className="h-4 w-4" />
                    {isActive ? "Deactivate" : "Activate"}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDelete(route)}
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
                  <MiniStat label="Code" value={route?.code || "—"} />
                  <MiniStat label="Area" value={route?.area || "—"} />
                  <MiniStat label="Status" value={route?.status || "—"} />
                </div>
              </div>

              {/* 1. Route & Location Details */}
              <div className="space-y-3">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Route & Location Details</h3>
                  <p className="text-[11px] text-gray-400">Geographic and code information</p>
                </div>

                <InfoGrid>
                  <InfoItem label="Route Code" value={route?.code} mono accent />
                  <InfoItem label="Route Name" value={route?.name} strong />
                  <InfoItem label="Area / Zone" value={route?.area} />
                  <InfoItem label="District" value={route?.district} />
                  <InfoItem label="Province / State" value={route?.province} />
                  <InfoItem label="Status" value={route?.status} strong />
                  
                  {route?.description && (
                    <div className="col-span-2">
                      <div className="mb-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                        Description / Notes
                      </div>
                      <div className="rounded-xl border border-gray-200 bg-gray-50 p-3.5 text-xs leading-5 text-gray-700">
                        {route.description}
                      </div>
                    </div>
                  )}
                </InfoGrid>
              </div>

              {/* Bottom spacing */}
              <div className="h-4" />
            </div>
          </div>
        )}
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
}: {
  label: string;
  value?: string | number | null;
  full?: boolean;
  mono?: boolean;
  strong?: boolean;
  accent?: boolean;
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