"use client";

import React from "react";
import { Store } from "lucide-react";
import { Customer } from "./types";

type CustomersTableProps = {
  customers: Customer[];
  onSelectCustomer: (cust: Customer) => void;
  isFiltered: boolean;
  onRegisterNew: () => void;
};

export function CustomersTable({
  customers,
  onSelectCustomer,
  isFiltered,
  onRegisterNew,
}: CustomersTableProps) {
  if (customers.length === 0) {
    return (
      <div className="p-12 text-center">
        <Store className="h-10 w-10 text-gray-300 mx-auto mb-3" />
        <h3 className="text-sm font-bold text-gray-800">No customer shops found</h3>
        <p className="mt-1 text-xs text-gray-500">
          {isFiltered
            ? "Try adjusting your search query or route filters."
            : 'Click "+ Register New Customer" above to add your first outlet.'}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs border-collapse">
        <thead>
          <tr className="border-b border-[#f1edff] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-400">
            <th className="px-5 py-3.5">Code</th>
            <th className="px-5 py-3.5">Shop Name & Owner</th>
            <th className="px-5 py-3.5">Business Type</th>
            <th className="px-5 py-3.5">Phone</th>
            <th className="px-5 py-3.5">Route</th>
            <th className="px-5 py-3.5">Customer Types & Credit</th>
            <th className="px-5 py-3.5">City / Address</th>
            <th className="px-5 py-3.5 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#f1edff]">
          {customers.map((cust) => {
            const assignedRoute = cust.routeCustomers?.[0]?.route;

            return (
              <tr
                key={cust.id}
                onClick={() => onSelectCustomer(cust)}
                className="hover:bg-[#fcfaff] transition cursor-pointer group"
              >
                <td className="px-5 py-4 font-mono font-bold text-[#5420d8] group-hover:underline">
                  {cust.code}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    {cust.photos?.[0] ? (
                      <img
                        src={cust.photos[0]}
                        alt={cust.name}
                        className="h-9 w-9 rounded-xl object-cover border border-[#ebe7f2] shrink-0"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold text-xs shrink-0">
                        <Store className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-gray-900">{cust.name}</p>
                      <span className="text-[10px] text-gray-400 block">
                        Owner: {cust.ownerName || "—"}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 font-semibold text-gray-700">
                  {cust.businessType || "—"}
                </td>
                <td className="px-5 py-4 text-gray-600">{cust.phone || "—"}</td>
                <td className="px-5 py-4">
                  {assignedRoute ? (
                    <div>
                      <span className="font-mono text-xs font-bold text-[#5420d8]">
                        {assignedRoute.code}
                      </span>
                      <span className="text-[11px] text-gray-600 block">
                        {assignedRoute.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-gray-400 italic">Unassigned</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-wrap gap-1 mb-1">
                    {(cust.customerTypes || []).map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[#f1edff] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  {cust.customerTypes?.includes("Credit") && (
                    <span className="text-[10px] text-gray-500 block">
                      Limit: Rs. {(cust.creditLimit || 0).toLocaleString()} |{" "}
                      {cust.creditPeriodDays || 0} Days
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 text-gray-600 max-w-[200px] truncate">
                  {cust.address || cust.city || "—"}
                </td>
                <td className="px-5 py-4 text-right">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                      cust.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-red-50 text-red-700 border-red-200"
                    }`}
                  >
                    {cust.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
