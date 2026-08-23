"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MapPin,
  Plus,
  Search,
  Store,
  X,
  Pencil,
  Power,
  Eye,
  Route as RouteIcon,
  Phone,
  Mail,
  Building,
  Upload,
} from "lucide-react";
import { CustomerImageUploader } from "@/components/customer-image-uploader";
import { uploadStagedCustomerImages } from "@/lib/utils/image-upload";

const CUSTOMER_TAGS_LIST = [
  "Credit",
  "Cooler",
  "Discount",
  "Bill To Bill",
  "Agreement",
  "Cheque",
  "Cash",
];

type Props = {
  companySlug: string;
  companyName: string;
  initialCustomers: any[];
  companyRoutes: any[];
  businessTypes?: string[];
  currentPage: number;
  totalPages: number;
  totalCustomers: number;
  pageSize: number;
  initialStats: {
    totalShops: number;
    activeShops: number;
    inactiveShops: number;
    totalRoutesCount: number;
  };
  initialSearch?: string;
  initialRouteId?: string;
  initialStatus?: string;
};

function formatNotesWithContacts(altPhone?: string, landline?: string) {
  let contactsPart = "";
  if (altPhone?.trim()) contactsPart += `[Alt: ${altPhone.trim()}] `;
  if (landline?.trim()) contactsPart += `[Landline: ${landline.trim()}] `;
  return contactsPart.trim() || undefined;
}

function parseNotesContacts(rawNotes?: string | null) {
  if (!rawNotes) return { altPhone: "", landline: "" };
  let altPhone = "";
  let landline = "";

  const altMatch = rawNotes.match(/\[Alt:\s*([^\]]+)\]/i);
  if (altMatch) {
    altPhone = altMatch[1].trim();
  }

  const landMatch = rawNotes.match(/\[Landline:\s*([^\]]+)\]/i);
  if (landMatch) {
    landline = landMatch[1].trim();
  }

  return { altPhone, landline };
}

export default function RetailShopsClient({
  companySlug,
  companyName,
  initialCustomers = [],
  companyRoutes = [],
  businessTypes = ["Grocery", "Wholesale", "Supermarket", "Pharmacy", "Hardware", "Bakery"],
  currentPage,
  pageSize = 50,
  initialStats,
  initialSearch = "",
  initialRouteId = "ALL",
  initialStatus = "ALL",
}: Props) {
  const router = useRouter();

  // Data & Pagination State
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<any[]>(initialCustomers);
  const [totalRecords, setTotalRecords] = useState(initialStats.totalShops);
  const [totalPagesState, setTotalPagesState] = useState(
    Math.max(1, Math.ceil(initialStats.totalShops / pageSize))
  );
  const [page, setPage] = useState(currentPage);
  const [stats, setStats] = useState(initialStats);

  // Dynamic Business Types State
  const [businessTypesList, setBusinessTypesList] = useState<string[]>(businessTypes);
  useEffect(() => {
    setBusinessTypesList(businessTypes);
  }, [businessTypes]);

  // Sub-modal state for adding new shop business type
  const [isBizModalOpen, setIsBizModalOpen] = useState(false);
  const [newBizInput, setNewBizInput] = useState("");

  // Add New Shop Type to Database & Local State
  const handleAddBusinessType = async (newType: string) => {
    const trimmed = newType.trim();
    if (!trimmed) return;

    if (!businessTypesList.includes(trimmed)) {
      setBusinessTypesList((prev) => [...prev, trimmed]);
    }
    setShopType(trimmed);
    setNewBizInput("");
    setIsBizModalOpen(false);

    try {
      const res = await fetch(`/api/company/${companySlug}/business-types`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.refresh();
      } else {
        console.error(data.error || "Failed to save business type.");
      }
    } catch (err) {
      console.error("Error saving business type to database:", err);
    }
  };

  // Search & Filters
  const [search, setSearch] = useState(initialSearch);
  const [routeFilter, setRouteFilter] = useState(initialRouteId);
  const [statusFilter, setStatusFilter] = useState(initialStatus);

  // Add / Edit Shop Modal
  const [shopModalOpen, setShopModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<any | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);

  // Form Fields
  const [shopName, setShopName] = useState("");
  const [shopCode, setShopCode] = useState("");
  const [shopAddress, setShopAddress] = useState("");
  const [shopType, setShopType] = useState(businessTypesList[0] || "Grocery");
  const [customerTypes, setCustomerTypes] = useState<string[]>(["Credit"]);
  const [mobile, setMobile] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [landline, setLandline] = useState("");
  const [email, setEmail] = useState("");
  const [selectedRouteId, setSelectedRouteId] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [creditLimit, setCreditLimit] = useState("20000");
  const [creditPeriodDays, setCreditPeriodDays] = useState("14");
  const [notes, setNotes] = useState("");
  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<string[]>([]);

  // View Drawer State
  const [viewCustomer, setViewCustomer] = useState<any | null>(null);

  // Toasts
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Auto-dismiss toasts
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

  // Fetch Customers API
  async function fetchCustomers(targetPage = page) {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.set("page", String(targetPage));
      params.set("limit", String(pageSize));
      if (search.trim()) params.set("search", search.trim());
      if (routeFilter !== "ALL") params.set("routeId", routeFilter);
      if (statusFilter !== "ALL") params.set("status", statusFilter);

      const res = await fetch(`/api/company/${companySlug}/customers?${params.toString()}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load retail shops.");
      }

      setCustomers(data.customers || []);
      setTotalRecords(data.total || 0);
      setTotalPagesState(data.totalPages || 1);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error fetching retail shops.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCustomers(1);
    setPage(1);
  }, [search, routeFilter, statusFilter, companySlug]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPagesState) {
      setPage(newPage);
      fetchCustomers(newPage);
    }
  };

  // Open Modal to Register New Shop Outlet
  const openAddShopModal = () => {
    setViewCustomer(null);
    setEditingCustomer(null);
    setShopName("");
    setShopCode("");
    setShopAddress("");
    setShopType(businessTypesList[0] || "Grocery");
    setCustomerTypes(["Credit"]);
    setMobile("");
    setAltPhone("");
    setLandline("");
    setEmail("");
    setSelectedRouteId(companyRoutes[0]?.id || "");
    setStatus("ACTIVE");
    setCreditLimit("20000");
    setCreditPeriodDays("14");
    setNotes("");
    setStagedFiles([]);
    setExistingPhotos([]);
    setShopModalOpen(true);
  };

  // Open Modal to Edit Shop
  const openEditShopModal = (cust: any) => {
    const { altPhone: extractedAlt, landline: extractedLand } = parseNotesContacts(cust.notes);
    const cleanNotesText = cust.notes
      ? cust.notes
          .replace(/\[Alt:[^\]]+\]\s*/gi, "")
          .replace(/\[Landline:[^\]]+\]\s*/gi, "")
          .trim()
      : "";

    setViewCustomer(null);
    setEditingCustomer(cust);
    setShopName(cust.name || "");
    setShopCode(cust.code || "");
    setShopAddress(cust.address || cust.city || "");
    setShopType(cust.businessType || businessTypesList[0] || "Grocery");
    setCustomerTypes(
      cust.customerTypes && cust.customerTypes.length > 0
        ? cust.customerTypes
        : ["Credit"]
    );
    setMobile(cust.phone || "");
    setAltPhone(extractedAlt);
    setLandline(extractedLand);
    setEmail(cust.email || "");
    setCreditLimit(String(cust.creditLimit ?? 20000));
    setCreditPeriodDays(String(cust.creditPeriodDays ?? 14));
    setNotes(cleanNotesText);

    const assignedRoute = cust.routeCustomers?.[0]?.route;
    setSelectedRouteId(assignedRoute?.id || "");
    setStatus(cust.isActive ? "ACTIVE" : "INACTIVE");
    setStagedFiles([]);
    setExistingPhotos(cust.photos || []);
    setShopModalOpen(true);
  };

  // Toggle Customer Types Checkbox
  const toggleCustomerType = (typeVal: string) => {
    if (customerTypes.includes(typeVal)) {
      setCustomerTypes(customerTypes.filter((t) => t !== typeVal));
    } else {
      setCustomerTypes([...customerTypes, typeVal]);
    }
  };

  // Image Upload Change (Using Supabase company-assets bucket - Same as Customer Page)
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size must be less than 5MB.");
        return;
      }

      // 1. Show immediate local preview
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setExistingPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);

      // 2. Upload file directly to Supabase storage bucket 'company-assets' (same as Customer page)
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const fileExt = file.name.split(".").pop() || "jpg";
        const randomStr = Math.random().toString(36).substring(2, 9);
        const fileName = `${companySlug}-${Date.now()}-${randomStr}.${fileExt}`;
        const filePath = `shops/${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from("company-assets")
          .upload(filePath, file, { cacheControl: "3600", upsert: true });

        if (!uploadErr) {
          const { data: publicUrlData } = supabase.storage
            .from("company-assets")
            .getPublicUrl(filePath);

          if (publicUrlData?.publicUrl) {
            setExistingPhotos((prev) => [
              ...prev.filter((p) => !p.startsWith("data:")),
              publicUrlData.publicUrl,
            ]);
          }
        }
      } catch (err) {
        console.warn("Supabase storage upload fallback:", err);
      }
    }
  };

  // Save / Update Shop
  const handleSaveShop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim()) {
      setError("Shop Name is required.");
      return;
    }

    setSaveLoading(true);
    setError("");

    try {
      let formattedNotes = notes.trim();
      const contactInfo = formatNotesWithContacts(altPhone, landline);
      if (contactInfo) {
        formattedNotes = formattedNotes
          ? `${contactInfo}\n${formattedNotes}`
          : contactInfo;
      }

      let uploadedUrls: string[] = [];
      if (stagedFiles.length > 0) {
        uploadedUrls = await uploadStagedCustomerImages(
          companySlug,
          editingCustomer?.id,
          stagedFiles
        );
      }

      const finalPhotos = [...existingPhotos, ...uploadedUrls];

      const payload = {
        name: shopName.trim(),
        code: shopCode.trim() || undefined,
        phone: mobile.trim() || undefined,
        email: email.trim() || undefined,
        address: shopAddress.trim() || undefined,
        city: shopAddress.trim() ? shopAddress.split(",").pop()?.trim() : undefined,
        businessType: shopType,
        customerTypes: customerTypes,
        creditLimit: customerTypes.includes("Credit") ? Number(creditLimit) || 0 : 0,
        creditPeriodDays: customerTypes.includes("Credit") ? Number(creditPeriodDays) || 0 : 0,
        notes: formattedNotes || undefined,
        photos: finalPhotos,
        routeId: selectedRouteId || null,
        isActive: status === "ACTIVE",
      };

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
        throw new Error(data.error || "Failed to save retail shop.");
      }

      setSuccess(
        editingCustomer
          ? "Retail shop updated successfully."
          : "Retail shop created successfully."
      );
      setShopModalOpen(false);
      fetchCustomers();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error saving shop profile.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Toggle Shop Status (Activate / Inactivate)
  const handleToggleStatus = async (cust: any) => {
    try {
      const res = await fetch(`/api/company/${companySlug}/customers/${cust.id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to update status.");
      }

      setSuccess("Retail shop status updated successfully.");
      if (viewCustomer && viewCustomer.id === cust.id) {
        setViewCustomer({ ...viewCustomer, isActive: !viewCustomer.isActive });
      }
      fetchCustomers();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error updating status.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alerts */}
      {success && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <CheckCircle2 className="h-4 w-4" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl bg-red-600 px-4 py-3 text-xs font-bold text-white shadow-xl animate-in fade-in slide-in-from-bottom-5">
          <AlertTriangle className="h-4 w-4" />
          <span>{error}</span>
        </div>
      )}

      {/* TOP SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#f1edff] pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-xs font-bold text-[#5420d8]">
              {companyName}
            </span>
            <span className="text-xs text-gray-400">•</span>
            <span className="text-xs font-semibold text-gray-500">Retail Outlets</span>
          </div>
          <h1 className="mt-1 text-2xl font-black text-[#17141f]">Retail Shops Manager</h1>
          <p className="mt-0.5 text-xs text-gray-500">
            Configure retail outlets, track delivery routes, audit customer credit limits and log offline ledger updates.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddShopModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] transition shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Retail Shop
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Total Shops</span>
            <Store className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#17141f]">{stats.totalShops}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Active Outlets</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-600">{stats.activeShops}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Inactive Outlets</span>
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-xl font-black text-amber-600">{stats.inactiveShops}</p>
        </div>

        <div className="rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Beat Routes</span>
            <RouteIcon className="h-4 w-4 text-[#5420d8]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#5420d8]">{stats.totalRoutesCount}</p>
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-[#ebe7f2] bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by shop name or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-[#e2ddec] bg-[#faf9fc] pl-9 pr-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
          />
        </div>

        <div className="flex w-full sm:w-auto items-center gap-2.5">
          <select
            value={routeFilter}
            onChange={(e) => setRouteFilter(e.target.value)}
            className="flex-1 sm:flex-initial rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All routes ({companyRoutes.length})</option>
            {companyRoutes.map((r: any) => (
              <option key={r.id} value={r.id}>
                {r.code} · {r.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial rounded-xl border border-[#e2ddec] bg-white px-3 py-2 text-xs font-semibold text-gray-700 focus:border-[#5420d8] focus:outline-none"
          >
            <option value="ALL">All status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* CUSTOMER/SHOP TABLE */}
      <div className="rounded-2xl border border-[#ebe7f2] bg-white shadow-xs overflow-hidden">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 text-gray-400">
            <Loader2 className="h-8 w-8 animate-spin text-[#5420d8] mb-2" />
            <p className="text-xs font-semibold">Loading retail outlets...</p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Store className="h-10 w-10 text-gray-300 mx-auto mb-3" />
            <h3 className="text-sm font-bold text-gray-800">No Retail Shops Found</h3>
            <p className="mt-1 text-xs text-gray-500">
              No retail outlets match your selected route or search criteria.
            </p>
            <button
              type="button"
              onClick={openAddShopModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-4 py-2 text-xs font-bold text-white hover:bg-[#4216b5]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Retail Shop
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-[#f1edff] bg-[#faf9fc] text-[10px] font-bold uppercase tracking-wider text-gray-400">
                  <th className="px-4 py-3.5">Image</th>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Shop Profile</th>
                  <th className="px-5 py-3.5">Beat Route</th>
                  <th className="px-4 py-3.5">Assigned Rep</th>
                  <th className="px-4 py-3.5">Outstanding</th>
                  <th className="px-4 py-3.5">Credit Limit</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f1edff]">
                {customers.map((cust) => {
                  const assignedRoute = cust.routeCustomers?.[0]?.route;
                  const assignedRep = assignedRoute?.primaryRep;
                  const isActive = cust.isActive;

                  return (
                    <tr
                      key={cust.id}
                      onClick={() => setViewCustomer(cust)}
                      className="hover:bg-[#faf9fc] transition cursor-pointer"
                    >
                      <td className="px-4 py-4">
                        {cust.photos?.[0] ? (
                          <img
                            src={cust.photos[0]}
                            alt={cust.name}
                            className="h-9 w-9 object-cover rounded-xl border border-[#e2ddec]"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8] font-bold">
                            <Store className="h-4 w-4" />
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-4 font-mono font-bold text-[#5420d8]">
                        {cust.code || cust.id.slice(0, 8)}
                      </td>

                      <td className="px-5 py-4">
                        <div>
                          <p className="font-bold text-[#17141f]">{cust.name}</p>
                          <p className="text-[11px] text-gray-500">
                            {[cust.city || cust.address, cust.phone].filter(Boolean).join(" • ") || "No details"}
                          </p>
                          <div className="flex flex-wrap items-center gap-1 mt-1">
                            {(cust.customerTypes && cust.customerTypes.length > 0
                              ? cust.customerTypes
                              : ["Cash customer"]
                            ).map((ct: string) => (
                              <span
                                key={ct}
                                className="rounded-md bg-gray-100 px-2 py-0.5 text-[9px] font-bold text-gray-600"
                              >
                                {ct}
                              </span>
                            ))}
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        {assignedRoute ? (
                          <div>
                            <span className="font-mono font-bold text-[#5420d8] mr-1">{assignedRoute.code}</span>
                            <span className="text-gray-700 font-medium">· {assignedRoute.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="px-4 py-4">
                        {assignedRep ? (
                          <span className="font-bold text-gray-800">{assignedRep.name || assignedRep.email}</span>
                        ) : (
                          <span className="text-gray-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      <td className="px-4 py-4 font-bold text-gray-800">RS 0.00</td>

                      <td className="px-4 py-4 font-semibold text-gray-600">
                        RS {Number(cust.creditLimit || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>

                      <td className="px-4 py-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-red-50 text-red-700 border border-red-200"
                          }`}
                        >
                          {isActive ? "active" : "inactive"}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => setViewCustomer(cust)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-[#f1edff] hover:text-[#5420d8] transition"
                            title="View Shop Details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditShopModal(cust)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-[#f1edff] hover:text-[#5420d8] transition"
                            title="Edit Shop"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(cust)}
                            className={`rounded-lg p-1.5 transition ${
                              isActive
                                ? "text-amber-500 hover:bg-amber-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={isActive ? "Inactivate" : "Activate"}
                          >
                            <Power className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PAGINATION BAR */}
        {totalPagesState > 1 && (
          <div className="flex items-center justify-between border-t border-[#f1edff] px-5 py-3.5 bg-[#faf9fc]">
            <p className="text-xs text-gray-500 font-medium">
              Showing page <span className="font-bold text-gray-800">{page}</span> of{" "}
              <span className="font-bold text-gray-800">{totalPagesState}</span> ({totalRecords} records)
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                className="rounded-xl border border-[#e2ddec] bg-white p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="px-3 py-1 text-xs font-bold text-[#5420d8]">{page}</span>
              <button
                type="button"
                disabled={page >= totalPagesState}
                onClick={() => handlePageChange(page + 1)}
                className="rounded-xl border border-[#e2ddec] bg-white p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ADD / EDIT RETAIL SHOP MODAL */}
      {shopModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-[#ebe7f2] my-auto overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#f1edff] px-6 py-4 bg-[#faf9fc]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#5420d8] text-white font-bold text-sm shadow-xs">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#17141f]">
                    {editingCustomer ? "Edit Retail Shop Profile" : "Register New Shop Outlet"}
                  </h3>
                  <p className="text-xs text-gray-500">{companyName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShopModalOpen(false)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveShop} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Shop Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Welcome Retail Store"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-bold text-[#17141f] focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Customer Payment / Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOMER_TAGS_LIST.map((tagVal) => {
                    const isChecked = customerTypes.includes(tagVal);
                    return (
                      <button
                        key={tagVal}
                        type="button"
                        onClick={() => toggleCustomerType(tagVal)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition border ${
                          isChecked
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : "bg-white text-gray-600 border-gray-200 hover:bg-[#f1edff]"
                        }`}
                      >
                        {tagVal}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Shop Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Street, area, city — full shop address"
                  value={shopAddress}
                  onChange={(e) => setShopAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Shop Type
                  </label>
                  <div className="flex items-center gap-2">
                    <select
                      value={shopType}
                      onChange={(e) => setShopType(e.target.value)}
                      className="flex-1 rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                    >
                      {businessTypesList.map((bt) => (
                        <option key={bt} value={bt}>
                          {bt}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setIsBizModalOpen(true)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#5420d8] text-white hover:bg-[#4216b5] transition shadow-xs"
                      title="Add New Shop Type"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Mobile <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 98200 11223"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Alternate Contact Number
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 98200 44556"
                    value={altPhone}
                    onChange={(e) => setAltPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Landline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 022-26372819"
                    value={landline}
                    onChange={(e) => setLandline(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. contact@welcomestore.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Beat Route
                  </label>
                  <select
                    value={selectedRouteId}
                    onChange={(e) => setSelectedRouteId(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  >
                    <option value="">[ Select route ]</option>
                    {companyRoutes.map((r: any) => (
                      <option key={r.id} value={r.id}>
                        {r.code} · {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                  >
                    <option value="ACTIVE">New / Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>

                {customerTypes.includes("Credit") && (
                  <>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Credit Limit (Rs.)
                      </label>
                      <input
                        type="number"
                        placeholder="20000"
                        value={creditLimit}
                        onChange={(e) => setCreditLimit(e.target.value)}
                        className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Credit Time Period
                      </label>
                      <select
                        value={creditPeriodDays}
                        onChange={(e) => setCreditPeriodDays(e.target.value)}
                        className="w-full rounded-xl border border-[#e2ddec] bg-white px-3.5 py-2 text-xs font-semibold text-gray-800 focus:border-[#5420d8] focus:outline-none"
                      >
                        <option value="7">7 days</option>
                        <option value="14">14 days</option>
                        <option value="30">30 days</option>
                        <option value="60">60 days</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Notes & Operational Remarks
                </label>
                <textarea
                  rows={2}
                  placeholder="Add operational notes or specific instructions..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white p-3 text-xs text-gray-800 focus:border-[#5420d8] focus:outline-none resize-none"
                />
              </div>

              {/* Multi-Image Upload Section */}
              <div className="pt-2 border-t border-[#f1edff]">
                <CustomerImageUploader
                  existingPhotos={existingPhotos}
                  stagedFiles={stagedFiles}
                  onStagedFilesChange={setStagedFiles}
                  onExistingPhotosChange={setExistingPhotos}
                  disabled={saveLoading}
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#f1edff]">
                <button
                  type="button"
                  onClick={() => setShopModalOpen(false)}
                  className="rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] disabled:opacity-50"
                >
                  {saveLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Shop Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW SHOP DRAWER */}
      {viewCustomer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="flex h-full w-full flex-col bg-white shadow-2xl border-l border-gray-200 sm:max-w-md">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 bg-[#faf9fc]">
              <div>
                <span className="rounded-lg bg-[#f1edff] px-2.5 py-1 text-[10px] font-bold text-[#5420d8] uppercase">
                  {viewCustomer.code}
                </span>
                <h3 className="mt-1 text-base font-bold text-gray-900">{viewCustomer.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewCustomer(null)}
                className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Actions Bar */}
            <div className="shrink-0 border-b border-gray-200 bg-gray-50 px-6 py-3">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => openEditShopModal(viewCustomer)}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#5420d8] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] transition"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Shop
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleStatus(viewCustomer)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm transition ${
                    viewCustomer.isActive
                      ? "bg-amber-600 hover:bg-amber-700"
                      : "bg-emerald-600 hover:bg-emerald-700"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {viewCustomer.isActive ? "Inactivate" : "Activate"}
                </button>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
              {viewCustomer.photos?.[0] && (
                <div className="flex justify-center mb-4">
                  <img
                    src={viewCustomer.photos[0]}
                    alt={viewCustomer.name}
                    className="h-36 w-full object-cover rounded-2xl border border-[#ebe7f2]"
                  />
                </div>
              )}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider border-b pb-1">
                  Shop & Contact Profile
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Shop Code</span>
                    <span className="font-mono font-bold text-[#5420d8]">{viewCustomer.code}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Status</span>
                    <span className="font-bold text-emerald-700">
                      {viewCustomer.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Shop Type</span>
                    <span className="font-semibold text-gray-800">{viewCustomer.businessType || "Grocery"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Mobile Phone</span>
                    <span className="font-semibold text-gray-800">{viewCustomer.phone || "—"}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Email Address</span>
                    <span className="text-gray-800">{viewCustomer.email || "—"}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Customer Types</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {(viewCustomer.customerTypes && viewCustomer.customerTypes.length > 0
                        ? viewCustomer.customerTypes
                        : ["Cash customer"]
                      ).map((ct: string) => (
                        <span key={ct} className="rounded-md bg-[#f1edff] px-2 py-0.5 text-[10px] font-bold text-[#5420d8]">
                          {ct}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Full Address</span>
                    <span className="text-gray-800">{viewCustomer.address || viewCustomer.city || "—"}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider border-b pb-1">
                  Beat Route & Sales Rep
                </h4>
                {viewCustomer.routeCustomers?.[0]?.route ? (
                  <div className="p-3 rounded-xl bg-[#faf9fc] border border-[#ebe7f2] space-y-1">
                    <p className="font-bold text-[#17141f]">
                      <span className="font-mono text-[#5420d8] mr-1">
                        {viewCustomer.routeCustomers[0].route.code}
                      </span>
                      · {viewCustomer.routeCustomers[0].route.name}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      Assigned Rep:{" "}
                      <span className="font-bold text-gray-800">
                        {viewCustomer.routeCustomers[0].route.primaryRep?.name || "Unassigned"}
                      </span>
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-gray-400 italic">No beat route assigned.</p>
                )}
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider border-b pb-1">
                  Financial Status
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-[#faf9fc] border border-[#ebe7f2]">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Outstanding</span>
                    <span className="font-bold text-gray-900 text-sm">RS 0.00</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#faf9fc] border border-[#ebe7f2]">
                    <span className="text-[10px] text-gray-400 font-semibold uppercase block">Credit Limit</span>
                    <span className="font-bold text-[#5420d8] text-sm">
                      RS {Number(viewCustomer.creditLimit || 0).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Sub-modal for adding new shop business type */}
      {isBizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newBizInput.trim()) {
                handleAddBusinessType(newBizInput);
              }
            }}
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] space-y-4 animate-in zoom-in-95"
          >
            <h3 className="text-sm font-bold text-gray-900">Add New Shop Type</h3>
            <input
              type="text"
              placeholder="e.g. Bakery, Stationery"
              value={newBizInput}
              onChange={(e) => setNewBizInput(e.target.value)}
              className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-3 text-xs text-gray-900 focus:outline-none"
            />
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBizModalOpen(false)}
                className="flex-1 rounded-xl border border-gray-200 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-xl bg-[#5420d8] py-2.5 text-xs font-bold text-white hover:bg-[#4216b5]"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
