"use client";

import React from "react";
import {
  Store,
  MapPin,
  Route as RouteIcon,
  CreditCard,
  FileText,
  Navigation,
  Pencil,
  Power,
  Trash2,
  X,
} from "lucide-react";
import { Customer } from "./types";

type CustomerDrawerProps = {
  customer: Customer;
  assignedRoutes?: Array<{
    id: string;
    code: string;
    name: string;
    area?: string | null;
  }>;
  onClose: () => void;
  onEdit: (cust: Customer) => void;
  onToggleStatus: (cust: Customer) => void;
  onDelete: (cust: Customer) => void;
};

export function CustomerDrawer({
  customer,
  assignedRoutes = [],
  onClose,
  onEdit,
  onToggleStatus,
  onDelete,
}: CustomerDrawerProps) {
  // Resolve assigned route from customer relations or fallback to assignedRoutes list
  const routeFromRelation =
    customer.routeCustomers?.find((rc) => rc?.route)?.route ||
    customer.routeCustomers?.[0]?.route ||
    (customer as any).route ||
    (customer as any).routeCustomer?.route;

  const routeIdFromCustomer =
    customer.routeId ||
    customer.routeCustomers?.[0]?.routeId ||
    customer.routeCustomers?.[0]?.route?.id ||
    (customer as any).routeCustomer?.routeId;

  const routeFromList = routeIdFromCustomer
    ? assignedRoutes.find((r) => r.id === routeIdFromCustomer)
    : undefined;

  const assignedRoute = routeFromRelation || routeFromList;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="flex items-start justify-between border-b border-[#f1edff] p-5 bg-[#faf9fc]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1edff] text-[#5420d8] font-bold">
              <Store className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#5420d8]">
                  {customer.code}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-bold border ${
                    customer.isActive
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-red-50 text-red-700 border-red-200"
                  }`}
                >
                  {customer.isActive ? "Active" : "Inactive"}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900">{customer.name}</h2>
              <p className="text-xs text-gray-500">
                Owner: {customer.ownerName || "Unspecified"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* In-Drawer Action Buttons Header */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-[#f1edff] bg-white">
          <button
            type="button"
            onClick={() => onEdit(customer)}
            className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-2xs"
          >
            <Pencil className="h-3.5 w-3.5 text-[#5420d8]" /> Edit
          </button>

          <button
            type="button"
            onClick={() => onToggleStatus(customer)}
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold shadow-2xs ${
              customer.isActive
                ? "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            }`}
          >
            <Power className="h-3.5 w-3.5" />
            {customer.isActive ? "Deactivate" : "Activate"}
          </button>

          <button
            type="button"
            onClick={() => onDelete(customer)}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 shadow-2xs ml-auto"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>

        {/* Drawer Main Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Section 1: Customer Profile & Details */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <Store className="h-4 w-4 text-[#5420d8]" /> Outlet Profile
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Business Type
                </span>
                <p className="font-bold text-gray-800">{customer.businessType || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Phone</span>
                <p className="font-bold text-gray-800">{customer.phone || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Email</span>
                <p className="font-bold text-gray-800">{customer.email || "N/A"}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">City</span>
                <p className="font-bold text-gray-800">{customer.city || "N/A"}</p>
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                Customer Tags / Types
              </span>
              <div className="flex flex-wrap gap-1">
                {(customer.customerTypes || []).map((t) => (
                  <span
                    key={t}
                    className="rounded-md bg-white border border-[#e2ddec] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Section 2: Address & Location */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <MapPin className="h-4 w-4 text-emerald-600" /> Address & Location
            </h3>

            <div className="text-xs space-y-2">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Street Address
                </span>
                <p className="font-bold text-gray-800">
                  {customer.address || "No address provided"}
                </p>
              </div>

              {customer.latitude && customer.longitude && (
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                    GPS Coordinates
                  </span>
                  <div className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 border border-blue-200 px-3 py-1 text-xs font-mono font-bold text-blue-700">
                    <Navigation className="h-3 w-3" />
                    {customer.latitude.toFixed(5)}, {customer.longitude.toFixed(5)}
                  </div>
                </div>
              )}

              {customer.photos && customer.photos.length > 0 && (
                <div className="pt-2">
                  <span className="text-[10px] font-bold text-gray-400 uppercase block mb-1">
                    Shop Photos
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {customer.photos.map((url, i) => (
                      <img
                        key={i}
                        src={url}
                        alt="Shop"
                        className="h-16 w-full rounded-lg object-cover border"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Route & Sales Rep */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <RouteIcon className="h-4 w-4 text-purple-600" /> Assigned Beat Route
            </h3>

            {assignedRoute ? (
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    Route Code
                  </span>
                  <p className="font-mono font-bold text-[#5420d8]">{assignedRoute.code}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    Route Name
                  </span>
                  <p className="font-bold text-gray-800">{assignedRoute.name}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    Area / Zone
                  </span>
                  <p className="font-bold text-gray-800">{assignedRoute.area || "N/A"}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-gray-400 uppercase">
                    Primary Rep
                  </span>
                  <p className="font-bold text-gray-800">
                    {assignedRoute.primaryRep?.name || "Assigned"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 italic">No route assigned.</p>
            )}
          </div>

          {/* Section 4: Credit & Financial Terms */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <CreditCard className="h-4 w-4 text-amber-600" /> Credit & Financial Terms
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Credit Limit
                </span>
                <p className="font-bold text-gray-900">
                  Rs. {(customer.creditLimit || 0).toLocaleString()}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Credit Period
                </span>
                <p className="font-bold text-gray-900">
                  {customer.creditPeriodDays || 0} Days
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Operational Notes */}
          {customer.notes && (
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-2">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-gray-500" /> Notes & Remarks
              </h3>
              <p className="text-xs text-gray-700 whitespace-pre-wrap">{customer.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
