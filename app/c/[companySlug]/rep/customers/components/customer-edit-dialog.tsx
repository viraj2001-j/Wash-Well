"use client";

import React, { useState } from "react";
import { X, Plus, Navigation, MapPin, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { Customer, RouteOption } from "./types";
import { CustomerImageUploader } from "@/components/customer-image-uploader";
import { uploadStagedCustomerImages } from "@/lib/utils/image-upload";

const CUSTOMER_TYPES_LIST = [
  "Credit",
  "Cooler",
  "Discount",
  "Bill To Bill",
  "Agreement",
  "Cheque",
  "Cash",
];

type CustomerEditDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  editingCustomer: Customer | null;
  assignedRoutes: RouteOption[];
  businessTypes: string[];
  onSave: (payload: any) => Promise<void>;
  onAddBusinessType: (newType: string) => void;
  loading: boolean;
};

export function CustomerEditDialog({
  isOpen,
  onClose,
  editingCustomer,
  assignedRoutes,
  businessTypes,
  onSave,
  onAddBusinessType,
  loading,
}: CustomerEditDialogProps) {
  const [modalStep, setModalStep] = useState(1);
  const [error, setError] = useState("");

  const [shopName, setShopName] = useState(editingCustomer?.name || "");
  const [ownerName, setOwnerName] = useState(editingCustomer?.ownerName || "");
  const [phone, setPhone] = useState(editingCustomer?.phone || "");
  const [email, setEmail] = useState(editingCustomer?.email || "");
  const [businessType, setBusinessType] = useState(
    editingCustomer?.businessType || businessTypes[0] || "Grocery"
  );
  const [customerTypes, setCustomerTypes] = useState<string[]>(
    editingCustomer?.customerTypes || ["Credit"]
  );
  const [creditLimit, setCreditLimit] = useState(
    String(editingCustomer?.creditLimit || 20000)
  );
  const [creditPeriodDays, setCreditPeriodDays] = useState(
    String(editingCustomer?.creditPeriodDays || 14)
  );
  const [formRouteId, setFormRouteId] = useState(
    editingCustomer?.routeCustomers?.[0]?.route?.id ||
      (editingCustomer as any)?.routeId ||
      assignedRoutes[0]?.id ||
      ""
  );
  const [latitude, setLatitude] = useState<number>(
    editingCustomer?.latitude || 7.48049
  );
  const [longitude, setLongitude] = useState<number>(
    editingCustomer?.longitude || 80.3702
  );
  const [address, setAddress] = useState(editingCustomer?.address || "");
  const [city, setCity] = useState(editingCustomer?.city || "");
  const [notes, setNotes] = useState(editingCustomer?.notes || "");

  const params = useParams();
  const companySlug = (params?.companySlug as string) || "";

  const [stagedFiles, setStagedFiles] = useState<File[]>([]);
  const [existingPhotos, setExistingPhotos] = useState<string[]>(
    editingCustomer?.photos || []
  );

  const [isBizModalOpen, setIsBizModalOpen] = useState(false);
  const [newBizInput, setNewBizInput] = useState("");

  // Sync state whenever editingCustomer or modal opens
  const prevIsOpenRef = React.useRef(false);
  const prevCustomerRef = React.useRef<Customer | null>(null);

  React.useEffect(() => {
    const justOpened = isOpen && !prevIsOpenRef.current;
    const customerChanged = editingCustomer !== prevCustomerRef.current;

    if (isOpen && (justOpened || customerChanged)) {
      setModalStep(1);
      setError("");
      setShopName(editingCustomer?.name || "");
      setOwnerName(editingCustomer?.ownerName || "");
      setPhone(editingCustomer?.phone || "");
      setEmail(editingCustomer?.email || "");
      setBusinessType(
        editingCustomer?.businessType || businessTypes[0] || "Grocery"
      );
      setCustomerTypes(
        editingCustomer?.customerTypes && editingCustomer.customerTypes.length > 0
          ? editingCustomer.customerTypes
          : ["Credit"]
      );
      setCreditLimit(String(editingCustomer?.creditLimit ?? 20000));
      setCreditPeriodDays(String(editingCustomer?.creditPeriodDays ?? 14));
      setFormRouteId(
        editingCustomer?.routeCustomers?.[0]?.route?.id ||
          (editingCustomer as any)?.routeId ||
          assignedRoutes[0]?.id ||
          ""
      );
      setLatitude(editingCustomer?.latitude || 7.48049);
      setLongitude(editingCustomer?.longitude || 80.3702);
      setAddress(editingCustomer?.address || "");
      setCity(editingCustomer?.city || "");
      setNotes(editingCustomer?.notes || "");
      setExistingPhotos(editingCustomer?.photos || []);
      setStagedFiles([]);
    }

    prevIsOpenRef.current = isOpen;
    prevCustomerRef.current = editingCustomer;
  }, [isOpen, editingCustomer]);

  if (!isOpen) return null;

  const toggleCustomerType = (type: string) => {
    if (customerTypes.includes(type)) {
      setCustomerTypes(customerTypes.filter((t) => t !== type));
    } else {
      setCustomerTypes([...customerTypes, type]);
    }
  };

  const handleCaptureGPS = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLatitude(pos.coords.latitude);
          setLongitude(pos.coords.longitude);
        },
        () => setError("GPS location access denied.")
      );
    }
  };

  const handleSubmit = async () => {
    if (!shopName.trim() || !phone.trim() || !formRouteId) {
      setError("Please fill in mandatory fields: Shop Name, Phone, and Route.");
      return;
    }

    setError("");

    try {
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
        ownerName: ownerName.trim() || null,
        phone: phone.trim() || null,
        email: email.trim() || null,
        businessType,
        customerTypes,
        creditLimit: customerTypes.includes("Credit") ? Number(creditLimit) : 0,
        creditPeriodDays: customerTypes.includes("Credit") ? Number(creditPeriodDays) : 0,
        address: address.trim() || null,
        city: city.trim() || null,
        latitude,
        longitude,
        notes: notes.trim() || null,
        photos: finalPhotos,
        routeId: formRouteId,
      };

      await onSave(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save customer images.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-white shadow-2xl border border-[#ebe7f2] my-auto overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#f1edff] px-6 py-4 bg-[#faf9fc]">
          <div>
            <h3 className="text-sm font-bold text-gray-900">
              {editingCustomer ? "Edit Customer Details" : "Register New Customer Shop"}
            </h3>
            <p className="text-[11px] text-gray-500">
              Fill in shop information, credit limits, and assign beat route.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-3 gap-2 px-6 pt-4 bg-[#faf9fc]">
          <div
            className={`flex flex-col items-center pb-2 border-b-2 cursor-pointer ${
              modalStep === 1
                ? "border-[#5420d8] text-[#5420d8]"
                : "border-gray-200 text-gray-400"
            }`}
            onClick={() => setModalStep(1)}
          >
            <span className="text-[11px] font-bold">1. Basic Info</span>
          </div>
          <div
            className={`flex flex-col items-center pb-2 border-b-2 cursor-pointer ${
              modalStep === 2
                ? "border-[#5420d8] text-[#5420d8]"
                : "border-gray-200 text-gray-400"
            }`}
            onClick={() => setModalStep(2)}
          >
            <span className="text-[11px] font-bold">2. Location</span>
          </div>
          <div
            className={`flex flex-col items-center pb-2 border-b-2 cursor-pointer ${
              modalStep === 3
                ? "border-[#5420d8] text-[#5420d8]"
                : "border-gray-200 text-gray-400"
            }`}
            onClick={() => setModalStep(3)}
          >
            <span className="text-[11px] font-bold">3. Financials & Notes</span>
          </div>
        </div>

        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {modalStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Assigned Beat / Route *
                </label>
                <select
                  value={formRouteId}
                  onChange={(e) => setFormRouteId(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs font-bold text-[#5420d8] focus:outline-none"
                >
                  <option value="">[ Select Route ]</option>
                  {assignedRoutes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} — {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Shop / Customer Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Saman Stores"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Owner Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Saman Perera"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    placeholder="077 xxx xxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="shop@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Business Type
                </label>
                <div className="flex items-center gap-2">
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="flex-1 rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs font-semibold text-gray-800 focus:outline-none"
                  >
                    {businessTypes.map((bt) => (
                      <option key={bt} value={bt}>
                        {bt}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setIsBizModalOpen(true)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#5420d8] text-white hover:bg-[#4216b5]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {modalStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Colombo, Kandy"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col justify-end">
                  <button
                    type="button"
                    onClick={handleCaptureGPS}
                    className="flex items-center justify-center gap-1.5 rounded-2xl bg-[#f1edff] px-3 py-2.5 text-xs font-bold text-[#5420d8] hover:bg-[#e4dcff]"
                  >
                    <Navigation className="h-3.5 w-3.5" /> Capture GPS
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Street Address
                </label>
                <textarea
                  rows={2}
                  placeholder="Street name, landmark, building number"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 focus:outline-none resize-none"
                />
              </div>

              <div className="relative h-28 w-full rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center overflow-hidden">
                <MapPin className="h-6 w-6 text-red-600 fill-red-100" />
                <div className="absolute bottom-2 left-2 rounded-lg bg-gray-900/80 px-2.5 py-1 font-mono text-[10px] text-white">
                  GPS: {latitude.toFixed(5)}, {longitude.toFixed(5)}
                </div>
              </div>
            </div>
          )}

          {modalStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Customer Payment / Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {CUSTOMER_TYPES_LIST.map((type) => {
                    const selected = customerTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => toggleCustomerType(type)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition border ${
                          selected
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : "bg-white text-gray-600 border-gray-200"
                        }`}
                      >
                        {type}
                      </button>
                    );
                  })}
                </div>
              </div>

              {customerTypes.includes("Credit") && (
                <div className="space-y-3 pt-2 border-t border-[#f1edff]">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Credit Limit (Rs.)
                    </label>
                    <input
                      type="number"
                      value={creditLimit}
                      onChange={(e) => setCreditLimit(e.target.value)}
                      className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs text-gray-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                      Credit Time Period
                    </label>
                    <select
                      value={creditPeriodDays}
                      onChange={(e) => setCreditPeriodDays(e.target.value)}
                      className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] px-4 py-2.5 text-xs font-semibold text-gray-800 focus:outline-none"
                    >
                      <option value="7">7 days</option>
                      <option value="14">14 days</option>
                      <option value="30">30 days</option>
                      <option value="60">60 days</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Notes & Operational Remarks
                </label>
                <textarea
                  rows={3}
                  placeholder="Add any specific instructions or notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-2xl border border-[#e2ddec] bg-[#faf9fc] p-3 text-xs text-gray-900 focus:outline-none resize-none"
                />
              </div>

              {/* Multi-Image Upload Section */}
              <div className="pt-2 border-t border-[#f1edff]">
                <CustomerImageUploader
                  existingPhotos={existingPhotos}
                  stagedFiles={stagedFiles}
                  onStagedFilesChange={setStagedFiles}
                  onExistingPhotosChange={setExistingPhotos}
                  disabled={loading}
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Bottom Controls */}
        <div className="flex items-center justify-between border-t border-[#f1edff] px-6 py-4 bg-[#faf9fc]">
          {modalStep > 1 ? (
            <button
              type="button"
              onClick={() => setModalStep(modalStep - 1)}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-600 hover:bg-gray-50"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {modalStep < 3 ? (
            <button
              type="button"
              onClick={() => {
                if (modalStep === 1 && (!shopName.trim() || !phone.trim() || !formRouteId)) {
                  setError("Please fill in mandatory fields: Shop Name, Phone, and Route.");
                  return;
                }
                setError("");
                setModalStep(modalStep + 1);
              }}
              className="rounded-xl bg-[#5420d8] px-5 py-2 text-xs font-bold text-white hover:bg-[#4216b5]"
            >
              Next
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-6 py-2 text-xs font-bold text-white hover:bg-[#4216b5] disabled:opacity-50"
            >
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingCustomer ? "Update Customer" : "Save Customer"}
            </button>
          )}
        </div>
      </div>

      {/* Sub-modal for adding business type */}
      {isBizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (newBizInput.trim()) {
                onAddBusinessType(newBizInput.trim());
                setBusinessType(newBizInput.trim());
                setNewBizInput("");
                setIsBizModalOpen(false);
              }
            }}
            className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl border border-[#ebe7f2] space-y-4 animate-in zoom-in-95"
          >
            <h3 className="text-sm font-bold text-gray-900">Add New Business Type</h3>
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
