"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { ProcessItem, ServiceItem, ActiveTab, LaundryStatsData } from "./components/types";
import { LaundryHeader } from "./components/laundry-header";
import { LaundryStats } from "./components/laundry-stats";
import { LaundryFilters } from "./components/laundry-filters";
import { LaundryTable } from "./components/laundry-table";
import { LaundryPagination } from "./components/laundry-pagination";
import LaundryDetailsDrawer from "./components/laundry-details-drawer";
import LaundryDetailsModal from "./components/laundry-details-modal";

interface LaundryDetailsClientProps {
  companySlug: string;
  companyName: string;
  activeTab: ActiveTab;
  processes: ProcessItem[];
  services: ServiceItem[];
  stats: LaundryStatsData;
  categories: string[];
  garments: string[];
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  initialSearch: string;
  initialFilter: string;
}

export default function LaundryDetailsClient({
  companySlug,
  companyName,
  activeTab,
  processes,
  services,
  stats,
  categories,
  garments,
  currentPage,
  totalPages,
  totalRecords,
  pageSize,
  initialSearch,
  initialFilter,
}: LaundryDetailsClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [search, setSearch] = useState(initialSearch);
  const [categoryOrGarmentFilter, setCategoryOrGarmentFilter] = useState(initialFilter);

  // Sync state if URL searchParams update
  useEffect(() => {
    setSearch(initialSearch);
    setCategoryOrGarmentFilter(initialFilter);
  }, [initialSearch, initialFilter]);

  // Drawer & Modal States
  const [drawerItem, setDrawerItem] = useState<ProcessItem | ServiceItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"CREATE" | "EDIT">("CREATE");
  const [selectedItemForEdit, setSelectedItemForEdit] = useState<ProcessItem | ServiceItem | null>(null);

  // Delete Modal State
  const [deletingItem, setDeletingItem] = useState<ProcessItem | ServiceItem | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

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
    router.push(`/c/${companySlug}/londary-details?${params.toString()}`);
  };

  const handleTabChange = (tab: ActiveTab) => {
    setDrawerItem(null);
    updateURL({ tab, search: "", filter: "ALL", page: "1" });
  };

  const handleFilterChange = (newSearch: string, newFilter: string) => {
    updateURL({ tab: activeTab, search: newSearch, filter: newFilter, page: "1" });
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategoryOrGarmentFilter("ALL");
    updateURL({ tab: activeTab, search: "", filter: "ALL", page: "1" });
  };

  const handlePageChange = (page: number) => {
    updateURL({ tab: activeTab, search, filter: categoryOrGarmentFilter, page: String(page) });
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setSelectedItemForEdit(null);
    setModalMode("CREATE");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (item: ProcessItem | ServiceItem) => {
    setSelectedItemForEdit(item);
    setModalMode("EDIT");
    setIsModalOpen(true);
  };

  // Submit Handler (Create / Edit)
  const handleFormSubmit = async (formData: any) => {
    setError("");
    const isProcess = activeTab === "processes";
    const endpoint = isProcess ? "processes" : "services";

    try {
      if (modalMode === "CREATE") {
        const res = await fetch(`/api/company/${companySlug}/laundry-details/${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to create record.");

        setSuccess(`${isProcess ? "Process record" : "Service package"} created successfully!`);
      } else {
        const targetId = selectedItemForEdit?.id;
        const res = await fetch(`/api/company/${companySlug}/laundry-details/${endpoint}/${targetId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });
        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Failed to update record.");

        if (drawerItem?.id === targetId) {
          setDrawerItem(isProcess ? result.process : result.service);
        }
        setSuccess(`${isProcess ? "Process record" : "Service package"} updated successfully!`);
      }
      setIsModalOpen(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed.");
      throw err;
    }
  };

  // Delete Handler
  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleteLoading(true);
    setError("");

    const isProcess = activeTab === "processes";
    const endpoint = isProcess ? "processes" : "services";

    try {
      const res = await fetch(`/api/company/${companySlug}/laundry-details/${endpoint}/${deletingItem.id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "Failed to delete record.");

      if (drawerItem?.id === deletingItem.id) {
        setDrawerItem(null);
      }

      setSuccess(`${isProcess ? "Process record" : "Service package"} deleted successfully!`);
      setDeletingItem(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Deletion failed.");
    } finally {
      setDeleteLoading(false);
    }
  };

  const currentItems = activeTab === "processes" ? processes : services;
  const currentOptions = activeTab === "processes" ? categories : garments;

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
      <LaundryHeader
        companyName={companyName}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onAddNew={handleOpenCreate}
      />

      {/* Statistics Cards */}
      <LaundryStats stats={stats} />

      {/* Filters & Search */}
      <LaundryFilters
        activeTab={activeTab}
        search={search}
        setSearch={setSearch}
        categoryOrGarmentFilter={categoryOrGarmentFilter}
        setCategoryOrGarmentFilter={setCategoryOrGarmentFilter}
        options={currentOptions}
        onFilterChange={handleFilterChange}
        onClearFilters={handleClearFilters}
      />

      {/* Table */}
      <div className="bg-white rounded-2xl border border-[#ebe7f2] shadow-xs overflow-hidden">
        <LaundryTable
          activeTab={activeTab}
          items={currentItems}
          selectedItemId={drawerItem?.id}
          onRowClick={(item) => setDrawerItem(item)}
          onEdit={(item) => handleOpenEdit(item)}
          onDelete={(item) => setDeletingItem(item)}
        />

        {/* Real 50-Record Server Pagination */}
        <LaundryPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={totalRecords}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Details Drawer */}
      <LaundryDetailsDrawer
        item={drawerItem}
        activeTab={activeTab}
        onClose={() => setDrawerItem(null)}
        onEdit={(item) => handleOpenEdit(item)}
        onDelete={(item) => setDeletingItem(item)}
      />

      {/* Add / Edit Modal */}
      <LaundryDetailsModal
        isOpen={isModalOpen}
        mode={modalMode}
        activeTab={activeTab}
        item={selectedItemForEdit}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
      />

      {/* Delete Confirmation Modal */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600 mx-auto mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="text-base font-bold text-gray-900">Delete Catalog Record</h3>
            <p className="mt-2 text-xs text-gray-500">
              Are you sure you want to remove{" "}
              <span className="font-bold text-gray-800">
                {activeTab === "processes"
                  ? (deletingItem as ProcessItem).processName
                  : (deletingItem as ServiceItem).serviceName}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setDeletingItem(null)}
                className="flex-1 rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleteLoading}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
