"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileText, Search, Printer, DollarSign, Calendar } from "lucide-react";
import InvoiceDrawer from "./invoice-drawer";
import { InvoicesPagination } from "./invoices-pagination";

export interface InvoicesClientProps {
  companySlug: string;
  companyName: string;
  company: any;
  invoices: any[];
  totalInvoices: number;
  totalBillingAmount: number;
  invoicesToday: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  initialSearch?: string;
  initialStatus?: string;
}

export default function InvoicesClient({
  companySlug,
  companyName,
  company,
  invoices,
  totalInvoices,
  totalBillingAmount,
  invoicesToday,
  currentPage,
  totalPages,
  pageSize,
  initialSearch = "",
  initialStatus = "ALL",
}: InvoicesClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  useEffect(() => {
    setSearchQuery(initialSearch);
    setStatusFilter(initialStatus);
  }, [initialSearch, initialStatus]);

  const updateURL = (newSearch: string, newStatus: string, newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newSearch.trim()) params.set("search", newSearch.trim());
    else params.delete("search");

    if (newStatus !== "ALL") params.set("status", newStatus);
    else params.delete("status");

    params.set("page", String(newPage));
    router.push(`/c/${companySlug}/invoices?${params.toString()}`);
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    updateURL(val, statusFilter, 1);
  };

  const handleStatusChange = (val: string) => {
    setStatusFilter(val);
    updateURL(searchQuery, val, 1);
  };

  const handlePageChange = (newPage: number) => {
    updateURL(searchQuery, statusFilter, newPage);
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50/50 min-h-screen">
      {/* Top Header */}
      <div className="flex justify-between items-center border-b border-gray-200/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-purple-100 px-2.5 py-1 text-[11px] font-bold text-purple-700">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">Invoices</span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Tax Invoices
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            View, review, and print customer tax invoices for {companyName}.
          </p>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              Total Invoices
            </span>
            <FileText className="h-4 w-4 text-purple-600" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-3">
            {totalInvoices}
          </h3>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-emerald-500 uppercase tracking-wider">
              Total Billing Value
            </span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-emerald-600 mt-3">
            Rs. {totalBillingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </h3>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-bold text-indigo-500 uppercase tracking-wider">
              Invoices Issued Today
            </span>
            <Calendar className="h-4 w-4 text-indigo-600" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-indigo-600 mt-3">
            {invoicesToday}
          </h3>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden space-y-2">
        {/* Search & Filter Bar */}
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 justify-between items-center bg-gray-50/50">
          <div className="relative w-full sm:w-96">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoice #, order #, customer code or name..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full sm:w-48 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700"
          >
            <option value="ALL">All Order Statuses</option>
            <option value="ACCEPT">ACCEPT</option>
            <option value="PROCESSING">PROCESSING</option>
            <option value="READY">READY</option>
            <option value="COMPLETED">COMPLETED</option>
          </select>
        </div>

        {/* Invoices Table without Action Icons */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                <th className="py-3.5 px-6">Invoice Number</th>
                <th className="py-3.5 px-6">Order ID</th>
                <th className="py-3.5 px-6">Customer</th>
                <th className="py-3.5 px-6">Route / Drivers</th>
                <th className="py-3.5 px-6">Grand Total</th>
                <th className="py-3.5 px-6">Issued Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-medium">
                    No invoices found matching your search criteria.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => {
                  const order = inv.order || {};
                  const cust = inv.customer || order.customer || {};
                  const routeCustomer = cust.routeCustomers?.[0];
                  const route = routeCustomer?.route;
                  const primaryDriver = route?.primaryRep?.name || route?.primaryRep?.email;
                  const backupDriver = route?.backupRep?.name || route?.backupRep?.email;
                  const assignedDriverName = primaryDriver || backupDriver || "Unassigned";

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className="hover:bg-purple-50/40 cursor-pointer transition group"
                    >
                      <td className="py-4 px-6 font-bold font-mono text-purple-600 group-hover:underline">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-4 px-6 font-mono text-gray-700">
                        #{order.code || order.id?.slice(-6).toUpperCase() || "—"}
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-gray-900">{cust.name || "Customer"}</p>
                        <p className="text-[10px] text-gray-400">Code: {cust.code || "—"}</p>
                      </td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-gray-800">{route?.name || route?.code || "Direct"}</p>
                        <p className="text-[10px] text-purple-600 font-semibold">
                          Driver: {assignedDriverName}
                        </p>
                      </td>
                      <td className="py-4 px-6 font-black text-gray-900">
                        Rs. {Number(inv.grandTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-4 px-6 text-gray-500">
                        {inv.issuedAt ? new Date(inv.issuedAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 50-Record Server Pagination */}
        <InvoicesPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalInvoices={totalInvoices}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Invoice Detail Drawer */}
      <InvoiceDrawer
        isOpen={!!selectedInvoice}
        invoice={selectedInvoice}
        company={company}
        onClose={() => setSelectedInvoice(null)}
      />
    </div>
  );
}
