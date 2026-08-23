"use client";

import React, { useState } from "react";
import { DataTableView, StatusBadge } from "@/components/ui/data-table-view";
import { FilterBar } from "@/components/ui/filter-bar";
import { BaseModal } from "@/components/ui/base-modal";
import { BaseDrawer } from "@/components/ui/base-drawer";
import { createCustomerAction } from "@/lib/actions/customer-route-actions";
import { User, Phone, MapPin, PlusCircle, Eye, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";

interface CustomersViewProps {
  companyId: string;
  userId: string;
  initialCustomers: any[];
  routes: any[];
}

export function CustomersView({
  companyId,
  userId,
  initialCustomers,
  routes,
}: CustomersViewProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  // New Customer Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [businessType, setBusinessType] = useState("Hotel");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [routeId, setRouteId] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const filteredCustomers = initialCustomers.filter((c) => {
    const term = searchQuery.toLowerCase();
    return (
      c.name?.toLowerCase().includes(term) ||
      c.code?.toLowerCase().includes(term) ||
      c.phone?.includes(term) ||
      c.city?.toLowerCase().includes(term)
    );
  });

  const handleCreateCustomer = async () => {
    if (!customerName.trim()) {
      setErrorMessage("Please enter customer or business name.");
      return;
    }

    setLoading(true);
    setErrorMessage("");

    const res = await createCustomerAction({
      companyId,
      name: customerName,
      ownerName,
      businessType,
      phone,
      email,
      address,
      city,
      routeId,
      creatorUserId: userId,
    });

    setLoading(false);

    if (res.success) {
      setIsCreateModalOpen(false);
      setCustomerName("");
      setOwnerName("");
      setPhone("");
      setEmail("");
      setAddress("");
      setCity("");
      setRouteId("");
      router.refresh();
    } else {
      setErrorMessage(res.error || "Failed to create customer");
    }
  };

  const columns = [
    {
      key: "name",
      header: "Customer Account",
      render: (row: any) => (
        <div>
          <div className="font-bold text-[#17141f]">{row.name}</div>
          <div className="text-[10px] text-[#8c8599]">
            {row.ownerName ? `Contact: ${row.ownerName}` : row.code}
          </div>
        </div>
      ),
    },
    {
      key: "businessType",
      header: "Category",
      render: (row: any) => (
        <span className="font-semibold text-[#5420d8]">{row.businessType || "Retail"}</span>
      ),
    },
    {
      key: "contact",
      header: "Phone & City",
      render: (row: any) => (
        <div>
          <div className="font-medium text-[#17141f]">{row.phone || "No phone"}</div>
          <div className="text-[10px] text-[#8c8599]">{row.city || "No location"}</div>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: any) => (
        <StatusBadge
          status={row.isActive ? "ACTIVE" : "INACTIVE"}
          variant={row.isActive ? "success" : "neutral"}
        />
      ),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right" as const,
      render: (row: any) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setSelectedCustomer(row)}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#e2ddec] text-[#5420d8] hover:bg-[#f2ecff]"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Header Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder="Search customer name, code or phone..."
        />

        <button
          type="button"
          onClick={() => {
            setIsCreateModalOpen(true);
            setErrorMessage("");
          }}
          className="flex h-10 items-center gap-2 rounded-xl bg-[#5420d8] px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-[#4318b5] shrink-0"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Customer</span>
        </button>
      </div>

      {/* Main Table */}
      <DataTableView
        columns={columns}
        data={filteredCustomers}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => setSelectedCustomer(row)}
        emptyTitle="No customers found"
        emptySubtitle="Add your first customer account to get started."
      />

      {/* Create Customer Modal */}
      {isCreateModalOpen && (
        <BaseModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create New Customer Account"
          subtitle="Add customer contact and route assignment details"
          primaryActionLabel="Create Customer"
          onPrimaryAction={handleCreateCustomer}
          primaryActionLoading={loading}
          errorMessage={errorMessage}
          size="lg"
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-[#17141f]">
                  Business / Customer Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. ABC Grand Hotel"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#17141f]">Category / Type</label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                >
                  <option value="Hotel">Hotel / Resort</option>
                  <option value="Restaurant">Restaurant / Cafe</option>
                  <option value="Hospital">Hospital / Clinic</option>
                  <option value="Salon">Salon / Spa</option>
                  <option value="Individual">Individual Retail</option>
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-[#17141f]">Contact Person Name</label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Kamal Perera"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#17141f]">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 0771234567"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-bold text-[#17141f]">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. 123 Kandy Road"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-[#17141f]">City / Area</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Kurunegala"
                  className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-[#17141f]">Assign Permanent Route</label>
              <select
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#e2ddec] bg-[#fbfafd] px-3 font-semibold focus:border-[#5420d8] focus:bg-white focus:outline-none"
              >
                <option value="">-- No Route Assigned --</option>
                {routes.map((r: any) => (
                  <option key={r.id} value={r.id}>
                    {r.code} - {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </BaseModal>
      )}

      {/* Customer Detail Drawer */}
      {selectedCustomer && (
        <BaseDrawer
          isOpen={!!selectedCustomer}
          onClose={() => setSelectedCustomer(null)}
          title={selectedCustomer.name}
          subtitle={`Code: ${selectedCustomer.code}`}
          badge={{ label: selectedCustomer.isActive ? "ACTIVE" : "INACTIVE", variant: selectedCustomer.isActive ? "success" : "neutral" }}
        >
          <div className="space-y-4 text-xs text-[#322b3c]">
            <div className="rounded-2xl border border-[#ebe7f2] bg-[#fbfafd] p-4 space-y-2">
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Contact Person:</span>
                <span className="font-bold text-[#17141f]">{selectedCustomer.ownerName || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Phone Number:</span>
                <span className="font-bold text-[#5420d8]">{selectedCustomer.phone || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">Address:</span>
                <span className="font-semibold">{selectedCustomer.address || "N/A"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8c8599]">City / Area:</span>
                <span className="font-semibold">{selectedCustomer.city || "N/A"}</span>
              </div>
            </div>
          </div>
        </BaseDrawer>
      )}
    </div>
  );
}
