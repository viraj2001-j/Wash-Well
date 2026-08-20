"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import OrderDrawer from "./order-drawer";
import { OrdersPagination } from "../components/orders-pagination";

export interface OrderDrawerWrapperProps {
  orders: any[];
  company: {
    id: string;
    name: string;
    slug: string;
    address?: string | null;
    city?: string | null;
    phone?: string | null;
    email?: string | null;
    logo?: string | null;
  };
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  pageSize: number;
  initialSearch?: string;
  initialStatus?: string;
}

export default function OrderDrawerWrapper({
  orders,
  company,
  currentPage,
  totalPages,
  totalOrders,
  pageSize,
  initialSearch = "",
  initialStatus = "ALL",
}: OrderDrawerWrapperProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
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
    router.push(`/c/${company.slug}/rep/orders/admin-accept?${params.toString()}`);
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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden space-y-2">
      {/* Search & Filter Bar */}
      <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row gap-3 justify-between items-center bg-gray-50/50">
        <input
          type="text"
          placeholder="Search by order ID, customer name, code or phone..."
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="w-full sm:w-96 bg-white border border-gray-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value)}
          className="w-full sm:w-48 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-700"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="ACCEPT">ACCEPT</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="READY">READY</option>
          <option value="COMPLETED">COMPLETED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>

      {/* Orders Table without Action Column */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/50 border-b border-gray-100 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
              <th className="py-3.5 px-6">Order ID</th>
              <th className="py-3.5 px-6">Customer</th>
              <th className="py-3.5 px-6">Sales Rep / Staff</th>
              <th className="py-3.5 px-6">Status</th>
              <th className="py-3.5 px-6">Items</th>
              <th className="py-3.5 px-6">Total Value</th>
              <th className="py-3.5 px-6">Booking Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-400 font-medium">
                  No orders found matching your search or filters.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className="hover:bg-purple-50/40 cursor-pointer transition group"
                >
                  <td className="py-4 px-6 font-bold font-mono text-purple-600 group-hover:underline">
                    #{order.code || order.id.slice(-6).toUpperCase()}
                  </td>
                  <td className="py-4 px-6">
                    <p className="font-bold text-gray-900">{order.customer?.name || "Customer"}</p>
                    <p className="text-[10px] text-gray-400">Code: {order.customer?.code || "—"}</p>
                  </td>
                  <td className="py-4 px-6 font-medium text-gray-700">
                    {order.user?.name || order.user?.email || "Staff Member"}
                  </td>
                  <td className="py-4 px-6">
                    <span
                      className={`px-2.5 py-1 font-bold text-[10px] rounded-full uppercase border ${
                        order.status === "PENDING"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : order.status === "ACCEPT"
                          ? "bg-purple-50 text-purple-800 border-purple-200"
                          : order.status === "PROCESSING"
                          ? "bg-blue-50 text-blue-800 border-blue-200"
                          : order.status === "READY"
                          ? "bg-indigo-50 text-indigo-800 border-indigo-200"
                          : order.status === "COMPLETED"
                          ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                          : "bg-red-50 text-red-800 border-red-200"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-semibold text-gray-700">
                    {(order.items || []).length} items
                  </td>
                  <td className="py-4 px-6 font-black text-gray-900">
                    Rs. {(order.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-4 px-6 text-gray-500">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 50-Record Server Pagination */}
      <div className="border-t border-gray-100 bg-white">
        <OrdersPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalOrders={totalOrders}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Drawer Component */}
      <OrderDrawer
        isOpen={!!selectedOrder}
        order={selectedOrder}
        company={company}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}