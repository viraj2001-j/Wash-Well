"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  UserPlus,
  X,
  Loader2,
  User,
  Key,
  Tag,
  MapPin,
  Home,
  Building,
  FileText,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
} from "lucide-react";
import type { CreateMemberInput } from "../../types";
import { PersonalEmploymentSection } from "./personal-employment-section";
import { LoginAccessSection } from "./login-access-section";
import { CustomerAccessSection } from "./customer-access-section";
import { RouteAssignmentSection } from "./route-assignment-section";
import { AddressSection } from "./address-section";
import { BankDetailsSection } from "./bank-details-section";
import { OtherSection } from "./other-section";
import { ManageTagsDialog } from "./manage-tags-dialog";

type CustomerTagItem = { id: string; name: string; color?: string | null };
type RouteItem = { id: string; code: string; name: string; district?: string | null; frequency?: string; targetCalls?: number };

type Props = {
  companySlug: string;
  companyName: string;
  availableRoles: string[];
  defaultRole: string;
  initialData?: any;
  mode?: "create" | "edit";
  onClose: () => void;
  onSubmit: (input: any) => Promise<void>;
  loading: boolean;
};

export function SalesRepRegistrationDialog({
  companySlug,
  companyName,
  availableRoles,
  defaultRole,
  initialData,
  mode = "create",
  onClose,
  onSubmit,
  loading,
}: Props) {
  const isEdit = mode === "edit" || !!initialData;
  const user = initialData?.user || initialData || {};

  const [activeTab, setActiveTab] = useState<number>(1);

  // Section 1: Personal / Employment
  const [personal, setPersonal] = useState({
    name: user.name || "",
    nationalId: user.nationalId || "",
    phone: user.phone || "",
    workPhone: user.workPhone || "",
    email: user.email || "",
    salary: user.salary !== undefined && user.salary !== null ? String(user.salary) : "",
    commissionRate: user.commissionRate !== undefined && user.commissionRate !== null ? String(user.commissionRate) : "",
    commissionType: user.commissionType || "PERCENTAGE",
  });

  // Section 2: Login & Access
  const [login, setLogin] = useState({
    username: user.username || "",
    password: isEdit ? "" : generateRandomPassword(),
    role: user.role || initialData?.role || defaultRole || "STAFF",
  });

  // Section 3: Customer Access
  const [tags, setTags] = useState<CustomerTagItem[]>([]);
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    user.customerTags ? user.customerTags.map((t: any) => t.tagId || t.tag?.id || t.id) : []
  );
  const [showManageTags, setShowManageTags] = useState(false);

  // Section 4: Route Assignment
  const [routes, setRoutes] = useState<RouteItem[]>([]);
  const [selectedRouteIds, setSelectedRouteIds] = useState<string[]>(
    user.routes ? user.routes.map((r: any) => r.routeId || r.route?.id || r.id) : []
  );

  // Section 5: Address
  const [address, setAddress] = useState({
    address1: user.address1 || "",
    address2: user.address2 || "",
    city: user.city || "",
    postalCode: user.postalCode || "",
    country: user.country || "Sri Lanka",
    province: user.province || "",
    latitude: user.latitude !== undefined && user.latitude !== null ? String(user.latitude) : "",
    longitude: user.longitude !== undefined && user.longitude !== null ? String(user.longitude) : "",
  });

  // Section 6: Bank Details
  const [bank, setBank] = useState({
    bankAccountName: user.bankAccountName || "",
    bankAccountNumber: user.bankAccountNumber || "",
    bankAccountType: user.bankAccountType || "SAVINGS",
    bankName: user.bankName || "",
    bankBranch: user.bankBranch || "",
    ifscCode: user.ifscCode || "",
    swiftCode: user.swiftCode || "",
  });

  // Section 7: Other
  const [other, setOther] = useState({
    notes: user.notes || "",
    termsAccepted: isEdit ? (user.termsAccepted !== false) : !!user.termsAccepted,
  });

  const [error, setError] = useState("");

  function generateRandomPassword() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%";
    let pass = "";
    for (let i = 0; i < 12; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return pass;
  }

  // Fetch Tags & Routes
  useEffect(() => {
    async function loadData() {
      try {
        const [tagRes, routeRes] = await Promise.all([
          fetch(`/api/company/${companySlug}/customer-tags`),
          fetch(`/api/company/${companySlug}/routes`),
        ]);

        if (tagRes.ok && tagRes.headers.get("content-type")?.includes("application/json")) {
          const tagData = await tagRes.json();
          if (Array.isArray(tagData.tags)) setTags(tagData.tags);
          else if (Array.isArray(tagData.data)) setTags(tagData.data);
        }

        if (routeRes.ok && routeRes.headers.get("content-type")?.includes("application/json")) {
          const routeData = await routeRes.json();
          if (Array.isArray(routeData.routes)) setRoutes(routeData.routes);
          else if (Array.isArray(routeData.data)) setRoutes(routeData.data);
        }
      } catch (err) {
        console.error("Error loading tags/routes:", err);
      }
    }
    loadData();
  }, [companySlug]);

  const handlePersonalChange = (field: string, val: string) => {
    setPersonal((prev) => ({ ...prev, [field]: val }));
  };

  const handleLoginChange = (field: string, val: string) => {
    setLogin((prev) => ({ ...prev, [field]: val }));
  };

  const handleAddressChange = (field: string, val: string) => {
    setAddress((prev) => ({ ...prev, [field]: val }));
  };

  const handleBankChange = (field: string, val: string) => {
    setBank((prev) => ({ ...prev, [field]: val }));
  };

  const handleOtherChange = (field: string, val: string | boolean) => {
    setOther((prev) => ({ ...prev, [field]: val }));
  };

  const handleToggleTag = (tagId: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleToggleRoute = (routeId: string) => {
    setSelectedRouteIds((prev) =>
      prev.includes(routeId) ? prev.filter((id) => id !== routeId) : [...prev, routeId]
    );
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!personal.name.trim()) {
      setActiveTab(1);
      setError("Sales Rep Name is required.");
      return;
    }
    if (!personal.nationalId.trim()) {
      setActiveTab(1);
      setError("National ID Number is required.");
      return;
    }
    if (!personal.phone.trim()) {
      setActiveTab(1);
      setError("Contact Mobile is required.");
      return;
    }
    if (!personal.email.trim()) {
      setActiveTab(1);
      setError("Email ID is required.");
      return;
    }
    if (!login.username.trim()) {
      setActiveTab(2);
      setError("Login Username is required.");
      return;
    }
    if (!isEdit && !login.password.trim()) {
      setActiveTab(2);
      setError("Login Password is required.");
      return;
    }
    if (!isEdit && !other.termsAccepted) {
      setActiveTab(7);
      setError("You must accept the Terms and Conditions to complete registration.");
      return;
    }

    await onSubmit({
      name: personal.name.trim(),
      nationalId: personal.nationalId.trim(),
      phone: personal.phone.trim(),
      workPhone: personal.workPhone.trim() || undefined,
      email: personal.email.trim().toLowerCase(),
      salary: personal.salary ? parseFloat(personal.salary) : undefined,
      commissionRate: personal.commissionRate ? parseFloat(personal.commissionRate) : undefined,
      commissionType: personal.commissionType,

      username: login.username.trim(),
      role: login.role,
      temporaryPassword: login.password || undefined,

      customerTagIds: selectedTagIds,
      routeIds: selectedRouteIds,

      address1: address.address1.trim() || undefined,
      address2: address.address2.trim() || undefined,
      city: address.city.trim() || undefined,
      postalCode: address.postalCode.trim() || undefined,
      country: address.country.trim() || "Sri Lanka",
      province: address.province.trim() || undefined,
      latitude: address.latitude ? parseFloat(address.latitude) : undefined,
      longitude: address.longitude ? parseFloat(address.longitude) : undefined,

      bankAccountName: bank.bankAccountName.trim() || undefined,
      bankAccountNumber: bank.bankAccountNumber.trim() || undefined,
      bankAccountType: bank.bankAccountType,
      bankName: bank.bankName.trim() || undefined,
      bankBranch: bank.bankBranch.trim() || undefined,
      ifscCode: bank.ifscCode.trim() || undefined,
      swiftCode: bank.swiftCode.trim() || undefined,

      notes: other.notes.trim() || undefined,
      termsAccepted: other.termsAccepted,
    });
  };

  const allTabs = [
    { id: 1, label: "Personal / Employment", icon: User },
    { id: 2, label: "Login & Access", icon: Key },
    { id: 3, label: "Customer Access", icon: Tag, roles: ["REP", "ADMIN"] },
    { id: 5, label: "Address", icon: Home },
    { id: 6, label: "Bank Details", icon: Building },
    { id: 7, label: "Other & Consent", icon: FileText },
  ];

  const visibleTabs = allTabs.filter((t) => !t.roles || t.roles.includes(login.role));

  // Ensure active tab is always visible when role switches
  useEffect(() => {
    const isCurrentTabVisible = visibleTabs.some((t) => t.id === activeTab);
    if (!isCurrentTabVisible && visibleTabs.length > 0) {
      setActiveTab(visibleTabs[0].id);
    }
  }, [login.role, visibleTabs, activeTab]);

  const currentTabIdx = visibleTabs.findIndex((t) => t.id === activeTab);
  const hasPrevTab = currentTabIdx > 0;
  const hasNextTab = currentTabIdx >= 0 && currentTabIdx < visibleTabs.length - 1;

  const goToPrevTab = () => {
    if (hasPrevTab) setActiveTab(visibleTabs[currentTabIdx - 1].id);
  };

  const goToNextTab = () => {
    if (hasNextTab) setActiveTab(visibleTabs[currentTabIdx + 1].id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl border border-[#ebe7f2] my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#f1edff] pb-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1edff] text-[#5420d8]">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-[#17141f]">
                {isEdit
                  ? `Edit Member Details (${login.role})`
                  : login.role === "REP"
                  ? "Sales Representative Registration"
                  : `Add New Member (${login.role})`}
              </h3>
              <p className="text-xs text-gray-500">
                {isEdit
                  ? `Update employee access and profile details for ${companyName}`
                  : `Register employee access and profile for ${companyName}`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 shrink-0">
            {error}
          </div>
        )}

        {/* Multi-Section Tabs */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto border-b border-gray-100 pb-2 shrink-0 no-scrollbar">
          {visibleTabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? "bg-[#5420d8] text-white shadow-sm"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto py-4 px-1 space-y-4">
          {activeTab === 1 && (
            <PersonalEmploymentSection data={personal} role={login.role} onChange={handlePersonalChange} />
          )}

          {activeTab === 2 && (
            <LoginAccessSection
              data={login}
              availableRoles={availableRoles}
              onChange={handleLoginChange}
              onGeneratePassword={() =>
                setLogin((prev) => ({ ...prev, password: generateRandomPassword() }))
              }
            />
          )}

          {activeTab === 3 && (
            <CustomerAccessSection
              tags={tags}
              selectedTagIds={selectedTagIds}
              onToggleTag={handleToggleTag}
              onOpenManageTags={() => setShowManageTags(true)}
            />
          )}

          {activeTab === 5 && <AddressSection data={address} onChange={handleAddressChange} />}

          {activeTab === 6 && <BankDetailsSection data={bank} onChange={handleBankChange} />}

          {activeTab === 7 && <OtherSection data={other} onChange={handleOtherChange} />}
        </form>

        {/* Footer Navigation Buttons */}
        <div className="flex items-center justify-between border-t border-[#f1edff] pt-4 shrink-0">
          <div className="flex items-center gap-2">
            {hasPrevTab && (
              <button
                type="button"
                onClick={goToPrevTab}
                className="flex items-center gap-1.5 rounded-xl border border-[#e2ddec] px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>
            )}
            {hasNextTab && (
              <button
                type="button"
                onClick={goToNextTab}
                className="flex items-center gap-1.5 rounded-xl bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-200"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#e2ddec] px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="flex items-center gap-1.5 rounded-xl bg-[#5420d8] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#4216b5] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              {loading ? (isEdit ? "Saving..." : "Registering...") : (isEdit ? "Save Changes" : "Register Sales Rep")}
            </button>
          </div>
        </div>
      </div>

      {/* Manage Customer Tags Sub-Dialog */}
      {showManageTags && (
        <ManageTagsDialog
          companySlug={companySlug}
          existingTags={tags}
          onClose={() => setShowManageTags(false)}
          onTagCreated={(newTag) => {
            setTags((prev) => [...prev, newTag]);
            setSelectedTagIds((prev) => [...prev, newTag.id]);
            setShowManageTags(false);
          }}
        />
      )}
    </div>
  );
}
