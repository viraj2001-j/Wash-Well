"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";

import { Customer, RouteOption, CustomerStatsData } from "./components/types";
import { CustomersHeader } from "./components/customers-header";
import { CustomersStats } from "./components/customers-stats";
import { CustomersFilters } from "./components/customers-filters";
import { CustomersTable } from "./components/customers-table";
import { CustomerPagination } from "./components/customer-pagination";
import { CustomerDrawer } from "./components/customer-drawer";
import { CustomerEditDialog } from "./components/customer-edit-dialog";
import { CustomerDeleteDialog } from "./components/customer-delete-dialog";
import { CustomerStatusDialog } from "./components/customer-status-dialog";

type RepCustomersClientProps = {
  companySlug: string;
  assignedRoutes: RouteOption[];
  initialCustomers: Customer[];
  currentPage: number;
  totalPages: number;
  totalCustomers: number;
  pageSize: number;
  initialStats: CustomerStatsData;
  initialBusinessTypes: string[];
  initialSearch?: string;
  initialRouteId?: string;
  initialStatus?: string;
};

export default function RepCustomersClient({
  companySlug,
  assignedRoutes = [],
  initialCustomers = [],
  currentPage,
  totalPages,
  totalCustomers,
  pageSize = 50,
  initialStats,
  initialBusinessTypes = [],
  initialSearch = "",
  initialRouteId = "ALL",
  initialStatus = "ALL",
}: RepCustomersClientProps) {
  const router = useRouter();

  // Search and Filters
  const [search, setSearch] = useState(initialSearch);
  const [routeFilter, setRouteFilter] = useState(initialRouteId);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  // Local State for Instant Reactive Updates without F5
  const [customerList, setCustomerList] = useState<Customer[]>(initialCustomers);
  const [statsData, setStatsData] = useState<CustomerStatsData>(initialStats);
  const [businessTypes, setBusinessTypes] = useState<string[]>(initialBusinessTypes);

  // Drawer state
  const [viewCustomer, setViewCustomer] = useState<Customer | null>(null);

  // Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [statusCustomer, setStatusCustomer] = useState<Customer | null>(null);

  // Loading and Notification States
  const [saveLoading, setSaveLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Sync props to state on navigation/re-render
  useEffect(() => {
    setCustomerList(initialCustomers);
  }, [initialCustomers]);

  useEffect(() => {
    setStatsData(initialStats);
  }, [initialStats]);

  // Auto-dismiss Toasts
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

  // Handle URL Filter Changes with Server-Side Queries
  const handleFilterChange = (
    newSearch: string,
    newRouteId: string,
    newStatus: string
  ) => {
    const params = new URLSearchParams();
    if (newSearch.trim()) params.set("search", newSearch.trim());
    if (newRouteId !== "ALL") params.set("routeId", newRouteId);
    if (newStatus !== "ALL") params.set("status", newStatus);
    params.set("page", "1");
    router.push(`/c/${companySlug}/rep/customers?${params.toString()}`);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (routeFilter !== "ALL") params.set("routeId", routeFilter);
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    params.set("page", String(newPage));
    router.push(`/c/${companySlug}/rep/customers?${params.toString()}`);
  };

  const handleClearFilters = () => {
    setSearch("");
    setRouteFilter("ALL");
    setStatusFilter("ALL");
    router.push(`/c/${companySlug}/rep/customers?page=1`);
  };

  const handleOpenCreate = () => {
    setEditingCustomer(null);
    setError("");
    setSuccess("");
    setIsEditModalOpen(true);
  };

  const handleOpenEdit = (cust: Customer) => {
    setEditingCustomer(cust);
    setError("");
    setSuccess("");
    setIsEditModalOpen(true);
  };

  const handleAddBusinessType = async (newType: string) => {
    const trimmed = newType.trim();
    if (!trimmed) return;

    if (!businessTypes.includes(trimmed)) {
      setBusinessTypes((prev) => [...prev, trimmed]);
    }

    try {
      const res = await fetch(`/api/company/${companySlug}/business-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        console.error(data.error || "Failed to save business type.");
      }
    } catch (err) {
      console.error("Error saving business type to database:", err);
    }
  };

  // Submit Create or Edit Customer
  const handleSaveCustomer = async (payload: any) => {
    setSaveLoading(true);
    setError("");

    try {
      const url = editingCustomer
        ? `/api/company/${companySlug}/customers/${editingCustomer.id}`
        : `/api/company/${companySlug}/customers`;

      const method = editingCustomer ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save customer details.");
      }

      const savedCust: Customer = data.customer;

      if (editingCustomer) {
        setCustomerList((prev) =>
          prev.map((c) => (c.id === editingCustomer.id ? { ...c, ...savedCust } : c))
        );
        if (viewCustomer?.id === editingCustomer.id) {
          setViewCustomer({ ...viewCustomer, ...savedCust });
        }
        setSuccess("Customer details updated successfully.");
      } else {
        setCustomerList((prev) => [savedCust, ...prev]);
        setStatsData((prev) => ({
          ...prev,
          totalShops: prev.totalShops + 1,
          activeShops: prev.activeShops + 1,
        }));
        setSuccess("Customer registered successfully.");
      }

      setIsEditModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save customer.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Toggle Activate / Inactivate Customer
  const handleToggleStatusSubmit = async () => {
    if (!statusCustomer) return;
    setStatusLoading(true);
    setError("");

    const newStatus = !statusCustomer.isActive;

    try {
      const res = await fetch(
        `/api/company/${companySlug}/customers/${statusCustomer.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update status.");
      }

      setCustomerList((prev) =>
        prev.map((c) => (c.id === statusCustomer.id ? { ...c, isActive: newStatus } : c))
      );

      if (viewCustomer?.id === statusCustomer.id) {
        setViewCustomer({ ...viewCustomer, isActive: newStatus });
      }

      setStatsData((prev) => ({
        ...prev,
        activeShops: newStatus ? prev.activeShops + 1 : Math.max(0, prev.activeShops - 1),
        inactiveShops: newStatus ? Math.max(0, prev.inactiveShops - 1) : prev.inactiveShops + 1,
      }));

      setSuccess(
        newStatus ? "Customer activated successfully." : "Customer deactivated successfully."
      );
      setStatusCustomer(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to change customer status.");
    } finally {
      setStatusLoading(false);
    }
  };

  // Delete Customer
  const handleDeleteCustomerSubmit = async () => {
    if (!deletingCustomer) return;
    setDeleteLoading(true);
    setError("");

    try {
      const res = await fetch(
        `/api/company/${companySlug}/customers/${deletingCustomer.id}`,
        {
          method: "DELETE",
        }
      );

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete customer.");
      }

      setCustomerList((prev) => prev.filter((c) => c.id !== deletingCustomer.id));
      if (viewCustomer?.id === deletingCustomer.id) {
        setViewCustomer(null);
      }

      setStatsData((prev) => ({
        ...prev,
        totalShops: Math.max(0, prev.totalShops - 1),
        activeShops: deletingCustomer.isActive
          ? Math.max(0, prev.activeShops - 1)
          : prev.activeShops,
        inactiveShops: !deletingCustomer.isActive
          ? Math.max(0, prev.inactiveShops - 1)
          : prev.inactiveShops,
      }));

      setSuccess("Customer deleted successfully.");
      setDeletingCustomer(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete customer.");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Notifications */}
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
      <CustomersHeader onRegisterNew={handleOpenCreate} />

      {/* Summary Cards */}
      <CustomersStats stats={statsData} />

      {/* Search & Filter Bar */}
      <CustomersFilters
        search={search}
        setSearch={setSearch}
        routeFilter={routeFilter}
        setRouteFilter={setRouteFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        assignedRoutes={assignedRoutes}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Customer Table Container */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white shadow-xs overflow-hidden">
        <CustomersTable
          customers={customerList}
          onSelectCustomer={setViewCustomer}
          isFiltered={Boolean(search || routeFilter !== "ALL" || statusFilter !== "ALL")}
          onRegisterNew={handleOpenCreate}
        />

        {/* Server-Side Pagination */}
        <CustomerPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCustomers={totalCustomers}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Customer Details Drawer */}
      {viewCustomer && (
        <CustomerDrawer
          customer={viewCustomer}
          assignedRoutes={assignedRoutes}
          onClose={() => setViewCustomer(null)}
          onEdit={(cust) => {
            setViewCustomer(null);
            handleOpenEdit(cust);
          }}
          onToggleStatus={(cust) => setStatusCustomer(cust)}
          onDelete={(cust) => setDeletingCustomer(cust)}
        />
      )}

      {/* Edit / Create Customer Dialog */}
      <CustomerEditDialog
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        editingCustomer={editingCustomer}
        assignedRoutes={assignedRoutes}
        businessTypes={businessTypes}
        onSave={handleSaveCustomer}
        onAddBusinessType={handleAddBusinessType}
        loading={saveLoading}
      />

      {/* Status Toggle Dialog */}
      <CustomerStatusDialog
        customer={statusCustomer}
        onClose={() => setStatusCustomer(null)}
        onConfirmToggle={handleToggleStatusSubmit}
        loading={statusLoading}
      />

      {/* Delete Dialog */}
      <CustomerDeleteDialog
        customer={deletingCustomer}
        onClose={() => setDeletingCustomer(null)}
        onConfirmDelete={handleDeleteCustomerSubmit}
        loading={deleteLoading}
      />
    </div>
  );
}