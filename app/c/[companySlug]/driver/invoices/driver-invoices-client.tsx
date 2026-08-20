"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Truck,
  FileText,
  Search,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

import DriverInvoiceDrawer from "./driver-invoice-drawer";

interface DriverInvoicesClientProps {
  companySlug: string;
  companyName: string;
  userRole: string;
  userName: string;
}

export default function DriverInvoicesClient({
  companySlug,
  companyName,
  userRole,
  userName,
}: DriverInvoicesClientProps) {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [selectedDrawerInvoice, setSelectedDrawerInvoice] = useState<any | null>(null);
  const [stats, setStats] = useState({
    totalCount: 0,
    pendingCount: 0,
    acceptedCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(
        `/api/company/${companySlug}/driver/invoices?${params.toString()}`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load driver invoices.");
      }

      setInvoices(data.invoices || []);
      setStats(
        data.stats || {
          totalCount: 0,
          pendingCount: 0,
          acceptedCount: 0,
        }
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to fetch invoices.");
    } finally {
      setLoading(false);
    }
  }, [companySlug, search, statusFilter]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const handleAcceptInvoice = async (invoiceId: string) => {
    setAcceptingId(invoiceId);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch(`/api/company/${companySlug}/driver/invoices`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to accept invoice.");
      }

      setSuccessMsg(`Invoice #${data.invoice?.invoiceNumber || ""} accepted successfully.`);
      fetchInvoices();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to accept invoice. Please try again.");
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 bg-gray-50/50 min-h-screen">
      {/* Toast Notifications */}
      {successMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-4 w-4" />
          <span>{successMsg}</span>
          <button
            onClick={() => setSuccessMsg("")}
            className="ml-2 text-white/80 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <AlertCircle className="h-4 w-4" />
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg("")}
            className="ml-2 text-white/80 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200/80 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-purple-100 px-2.5 py-1 text-[11px] font-bold text-purple-700">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">
              Driver Portal
            </span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <Truck className="h-6 w-6 text-[#5420d8]" />
            Driver Invoices
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Review and accept delivery invoices assigned to your active working routes.
          </p>
        </div>

        <button
          onClick={() => fetchInvoices()}
          disabled={loading}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition shadow-xs disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Assigned Invoices
            </span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-900">
              {stats.totalCount}
            </span>
            <span className="text-[11px] text-gray-400">Total assigned</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Pending Acceptance
            </span>
            <span className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-600">
              {stats.pendingCount}
            </span>
            <span className="text-[11px] text-amber-700/60">Awaiting action</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Accepted Invoices
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600">
              {stats.acceptedCount}
            </span>
            <span className="text-[11px] text-emerald-700/60">Confirmed</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search invoice number, shop, phone, city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-purple-600 transition"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">
            Status:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-44 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700 focus:outline-none focus:border-purple-600 transition"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending Acceptance</option>
            <option value="ACCEPTED">Accepted</option>
          </select>
        </div>
      </div>

      {/* Invoices List / Table */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center shadow-xs">
          <Loader2 className="h-8 w-8 text-[#5420d8] animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-gray-600">
            Loading assigned driver invoices...
          </p>
        </div>
      ) : invoices.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-200 text-center">
          <Truck className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-800">No invoices available</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            There are currently no driver invoices matching your filters or working route assignments.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-gray-50/80 border-b border-gray-100 text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-3.5">Invoice / Order</th>
                  <th className="px-4 py-3.5">Customer / Shop</th>
                  <th className="px-4 py-3.5">Assigned Route</th>
                  <th className="px-4 py-3.5">Grand Total</th>
                  <th className="px-4 py-3.5">Order Status</th>
                  <th className="px-4 py-3.5">Acceptance Status</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {invoices.map((inv: any) => {
                  const isAccepted = inv.driverAcceptanceStatus === "ACCEPTED";
                  const isAcceptingThis = acceptingId === inv.id;
                  const routes = inv.customer?.routeCustomers || [];
                  const primaryRoute = routes[0]?.route;

                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedDrawerInvoice(inv)}
                      className="hover:bg-purple-50/40 cursor-pointer transition"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-[#5420d8]">
                          {inv.invoiceNumber}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          Issued: {new Date(inv.issuedAt).toLocaleDateString()}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-bold text-gray-900">
                          <span className="font-mono text-purple-600 mr-1">
                            {inv.customer?.code}
                          </span>
                          {inv.customer?.name}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5">
                          {inv.customer?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-gray-400" />
                              {inv.customer.phone}
                            </span>
                          )}
                          {(inv.customer?.city || inv.customer?.address) && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-gray-400" />
                              {inv.customer.city || inv.customer.address}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {primaryRoute ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-purple-50 border border-purple-100 text-[10px] font-bold text-purple-700">
                            {primaryRoute.code} — {primaryRoute.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 italic">Unassigned</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-gray-900">
                        RS {Number(inv.grandTotal || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.order?.status === "COMPLETED"
                              ? "bg-emerald-100 text-emerald-800"
                              : inv.order?.status === "READY"
                              ? "bg-blue-100 text-blue-800"
                              : inv.order?.status === "PROCESSING"
                              ? "bg-indigo-100 text-indigo-800"
                              : inv.order?.status === "ACCEPT"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {inv.order?.status || "PENDING"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        {isAccepted ? (
                          <div className="flex flex-col gap-0.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                              Accepted
                            </span>
                            {inv.driverAcceptedAt && (
                              <span className="text-[10px] text-gray-400">
                                {new Date(inv.driverAcceptedAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700">
                            <Clock className="h-3.5 w-3.5 text-amber-600" />
                            Pending Acceptance
                          </span>
                        )}
                      </td>

                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {isAccepted ? (
                          <button
                            onClick={() => setSelectedDrawerInvoice(inv)}
                            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition inline-flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            View Collected
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedDrawerInvoice(inv)}
                            className="px-4 py-1.5 rounded-xl bg-[#5420d8] hover:bg-[#4318b5] text-white text-xs font-bold shadow-xs hover:shadow-md transition inline-flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            View & Collect
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Driver Invoice Drawer */}
      {selectedDrawerInvoice && (
        <DriverInvoiceDrawer
          invoice={selectedDrawerInvoice}
          companySlug={companySlug}
          companyName={companyName}
          isOpen={!!selectedDrawerInvoice}
          onClose={() => setSelectedDrawerInvoice(null)}
          onRefresh={() => {
            fetchInvoices();
            setSelectedDrawerInvoice(null);
          }}
        />
      )}
    </div>
  );
}
