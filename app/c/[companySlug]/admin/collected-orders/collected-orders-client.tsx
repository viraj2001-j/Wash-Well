"use client";

import { useState, useEffect, useCallback } from "react";
import {
  PackageCheck,
  Search,
  CheckCircle2,
  Calendar,
  Truck,
  MapPin,
  Phone,
  Loader2,
  RefreshCw,
  FileText,
} from "lucide-react";
import CollectedOrderDrawer from "./collected-order-drawer";

interface CollectedOrdersClientProps {
  companySlug: string;
  companyName: string;
}

export default function CollectedOrdersClient({
  companySlug,
  companyName,
}: CollectedOrdersClientProps) {
  const [orders, setOrders] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalCollectedCount: 0,
    totalCollectedAmount: 0,
    collectedTodayCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedDrawerOrder, setSelectedDrawerOrder] = useState<any | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const fetchCollectedOrders = useCallback(async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());

      const res = await fetch(
        `/api/company/${companySlug}/admin/collected-orders?${params.toString()}`
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch collected orders.");
      }

      setOrders(data.collectedOrders || []);
      setStats(
        data.stats || {
          totalCollectedCount: 0,
          totalCollectedAmount: 0,
          collectedTodayCount: 0,
        }
      );
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to load collected orders.");
    } finally {
      setLoading(false);
    }
  }, [companySlug, search]);

  useEffect(() => {
    fetchCollectedOrders();
  }, [fetchCollectedOrders]);

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-200/80 pb-4 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-[11px] font-semibold text-gray-500">
              Admin Portal
            </span>
          </div>
          <h1 className="mt-1 text-xl sm:text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <PackageCheck className="h-6 w-6 text-emerald-600" />
            Collected Orders
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            View orders and invoices collected by drivers across company routes.
          </p>
        </div>

        <button
          onClick={() => fetchCollectedOrders()}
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
              Total Collected Orders
            </span>
            <span className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-gray-900">
              {stats.totalCollectedCount}
            </span>
            <span className="text-[11px] text-gray-400">Total records</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Collected Today
            </span>
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Calendar className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-blue-600">
              {stats.collectedTodayCount}
            </span>
            <span className="text-[11px] text-blue-700/60">Today's count</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500">
              Total Invoice Amount
            </span>
            <span className="p-2 rounded-xl bg-purple-50 text-purple-600">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-purple-700">
              RS {stats.totalCollectedAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-gray-100 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search order #, invoice #, customer, phone, driver..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-emerald-600 transition"
          />
        </div>
      </div>

      {/* Orders List / Table */}
      {loading ? (
        <div className="bg-white p-12 rounded-2xl border border-gray-100 text-center shadow-xs">
          <Loader2 className="h-8 w-8 text-emerald-600 animate-spin mx-auto mb-3" />
          <p className="text-xs font-semibold text-gray-600">
            Loading collected orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed border-gray-200 text-center">
          <PackageCheck className="h-10 w-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-gray-800">No collected orders found</h3>
          <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
            Orders collected by drivers will appear here.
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
                  <th className="px-4 py-3.5">Collected By Driver</th>
                  <th className="px-4 py-3.5">Collection Date</th>
                  <th className="px-4 py-3.5">Grand Total</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((item: any) => {
                  const routes = item.customer?.routeCustomers || [];
                  const primaryRoute = routes[0]?.route;

                  return (
                    <tr
                      key={item.id}
                      onClick={() => setSelectedDrawerOrder(item)}
                      className="hover:bg-emerald-50/30 cursor-pointer transition"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-bold text-emerald-700">
                          {item.invoiceNumber}
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          Order #{item.order?.code || item.order?.id?.slice(-6).toUpperCase()}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-bold text-gray-900">
                          <span className="font-mono text-purple-600 mr-1">
                            {item.customer?.code}
                          </span>
                          {item.customer?.name}
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5">
                          {item.customer?.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-gray-400" />
                              {item.customer.phone}
                            </span>
                          )}
                          {(item.customer?.city || item.customer?.address) && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-gray-400" />
                              {item.customer.city || item.customer.address}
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

                      <td className="px-4 py-3.5">
                        <span className="font-bold text-gray-800 flex items-center gap-1">
                          <Truck className="h-3.5 w-3.5 text-purple-600" />
                          {item.collectedByDriver?.name || item.collectedByDriver?.email || "Driver"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-medium text-gray-800">
                          {new Date(item.collectedAt).toLocaleDateString()}
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {new Date(item.collectedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-bold text-gray-900">
                        RS {Number(item.grandTotal || 0).toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>

                      <td
                        className="px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setSelectedDrawerOrder(item)}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Admin Collected Order Drawer */}
      {selectedDrawerOrder && (
        <CollectedOrderDrawer
          item={selectedDrawerOrder}
          companySlug={companySlug}
          companyName={companyName}
          isOpen={!!selectedDrawerOrder}
          onClose={() => setSelectedDrawerOrder(null)}
        />
      )}
    </div>
  );
}
