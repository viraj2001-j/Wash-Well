"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import {
  ProcessItem,
  ServiceItem,
  CustomerItem,
  OrderRecord,
  OrderStatsData,
  CartItem,
} from "./components/types";
import { OrdersHeader } from "./components/orders-header";
import { OrdersStats } from "./components/orders-stats";
import { OrdersFilters } from "./components/orders-filters";
import { OrdersTable } from "./components/orders-table";
import { OrdersMobileList } from "./components/orders-mobile-list";
import { OrdersPagination } from "./components/orders-pagination";
import { OrderDrawer } from "./components/order-drawer";
import { OrderCreateModal } from "./components/order-create-modal";
import { OrderReceiptModal } from "./components/order-receipt-modal";

interface OrdersClientProps {
  companySlug: string;
  companyName: string;
  processes: ProcessItem[];
  services: ServiceItem[];
  customers: CustomerItem[];
  orders: OrderRecord[];
  stats: OrderStatsData;
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  pageSize: number;
  initialSearch: string;
  initialStatus: string;
}

export default function OrdersClient({
  companySlug,
  companyName,
  processes = [],
  services = [],
  customers = [],
  orders = [],
  stats,
  currentPage,
  totalPages,
  totalOrders,
  pageSize,
  initialSearch,
  initialStatus,
}: OrdersClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  useEffect(() => {
    setSearch(initialSearch);
    setStatusFilter(initialStatus);
  }, [initialSearch, initialStatus]);

  // Drawer & Modal States
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createdReceiptOrder, setCreatedReceiptOrder] = useState<any | null>(null);

  // Toasts
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const updateURL = (paramsObj: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(paramsObj).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
    });
    router.push(`/c/${companySlug}/rep/orders?${params.toString()}`);
  };

  const handleFilterChange = (newSearch: string, newStatus: string) => {
    updateURL({ search: newSearch, status: newStatus, page: "1" });
  };

  const handleClearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    updateURL({ search: "", status: "ALL", page: "1" });
  };

  const handlePageChange = (page: number) => {
    updateURL({ search, status: statusFilter, page: String(page) });
  };

  // Submit Order Handler
  const handleCreateOrder = async (
    customerId: string,
    items: CartItem[],
    notes: string
  ) => {
    try {
      const response = await fetch(`/api/company/${companySlug}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, items, notes }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to create order.");

      setSuccess("Order placed successfully!");
      if (result.order) {
        setCreatedReceiptOrder(result.order);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order.");
      throw err;
    }
  };

  // Update Status Handler
  const handleUpdateStatus = async (
    orderId: string,
    newStatus: OrderRecord["status"]
  ) => {
    try {
      const response = await fetch(`/api/company/${companySlug}/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to update order status.");

      if (selectedOrder?.id === orderId) {
        setSelectedOrder(result.order);
      }

      setSuccess(`Order status updated to ${newStatus}.`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
      throw err;
    }
  };

  // Cancel Order Handler
  const handleCancelOrder = async (orderId: string) => {
    try {
      const response = await fetch(`/api/company/${companySlug}/orders/${orderId}`, {
        method: "DELETE",
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to cancel order.");

      if (selectedOrder?.id === orderId) {
        setSelectedOrder(result.order);
      }

      setSuccess("Order cancelled successfully.");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to cancel order.");
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Banners */}
      {success && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="fixed top-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-top-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Header */}
      <OrdersHeader
        companyName={companyName}
        onCreateNew={() => setIsCreateModalOpen(true)}
      />

      {/* Statistics Cards */}
      <OrdersStats stats={stats} />

      {/* Filters & Search */}
      <OrdersFilters
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Desktop Table & Mobile List Container */}
      <div className="space-y-4">
        {/* Desktop Table View */}
        <OrdersTable
          orders={orders}
          selectedOrderId={selectedOrder?.id}
          onRowClick={(ord) => setSelectedOrder(ord)}
        />

        {/* Mobile List View */}
        <OrdersMobileList
          orders={orders}
          selectedOrderId={selectedOrder?.id}
          onCardClick={(ord) => setSelectedOrder(ord)}
        />

        {/* Real 50-Record Server Pagination */}
        <div className="bg-white rounded-2xl border border-[#ebe7f2] shadow-xs">
          <OrdersPagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalOrders={totalOrders}
            pageSize={pageSize}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* Order Details Drawer */}
      <OrderDrawer
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleUpdateStatus}
        onCancelOrder={handleCancelOrder}
      />

      {/* Create Order Modal */}
      <OrderCreateModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        customers={customers}
        processes={processes}
        services={services}
        onSubmitOrder={handleCreateOrder}
      />

      {/* Non-Financial Order Receipt Modal */}
      <OrderReceiptModal
        isOpen={Boolean(createdReceiptOrder)}
        onClose={() => setCreatedReceiptOrder(null)}
        companyName={companyName}
        order={createdReceiptOrder}
        onError={setError}
      />
    </div>
  );
}
