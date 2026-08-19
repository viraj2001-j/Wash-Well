"use client";

import {
  ArrowLeft,
  Building2,
  Check,
  Globe2,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Upload,
  X,
} from "lucide-react";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import type { CompanyType } from "./company";

export default function NewCompanyPage() {
  const router = useRouter();

  const [companyTypes, setCompanyTypes] =
    useState<CompanyType[]>([]);

  const [loadingTypes, setLoadingTypes] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [typeId, setTypeId] = useState("");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("Sri Lanka");

  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be smaller than 5MB.");
      return;
    }

    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handleRemoveLogo() {
    setLogo(null);
    setLogoPreview("");
  }

  const generatedSlug = useMemo(() => {
    return name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }, [name]);

  useEffect(() => {
    let cancelled = false;

    async function loadTypes() {
      try {
        setLoadingTypes(true);

        const response = await fetch(
          "/api/company-types",
          {
            cache: "no-store",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Failed to load company types."
          );
        }

        if (!cancelled) {
          setCompanyTypes(
            Array.isArray(data?.companyTypes)
              ? data.companyTypes
              : []
          );
        }
      } catch (error) {
        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Failed to load company types."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingTypes(false);
        }
      }
    }

    loadTypes();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Company name is required.");
      return;
    }

    if (!code.trim()) {
      setError("Company code is required.");
      return;
    }

    if (!typeId) {
      setError("Please select a company type.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", name.trim());
      formData.append("code", code.trim().toUpperCase());
      formData.append("typeId", typeId);
      formData.append("slug", generatedSlug);
      if (email.trim()) formData.append("email", email.trim());
      if (phone.trim()) formData.append("phone", phone.trim());
      if (address.trim()) formData.append("address", address.trim());
      if (city.trim()) formData.append("city", city.trim());
      if (country.trim()) formData.append("country", country.trim());
      if (logo) formData.append("logo", logo);

      const response = await fetch(
        "/api/companies",
        {
          method: "POST",
          body: formData,
        }
      );

      const contentType =
        response.headers.get("content-type") || "";

      let data: Record<string, unknown> = {};

      if (contentType.includes("application/json")) {
        data = (await response.json()) as Record<string, unknown>;
      } else {
        await response.text();
      }

      if (!response.ok) {
        const msg = String(data?.message || data?.error || `Failed to create company (${response.status})`);
        throw new Error(msg);
      }

      router.push("/admin/companies");
      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create company."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#f7f6fa]">
      <div className="mx-auto w-full max-w-[1250px] px-5 py-7 sm:px-8 lg:px-10">
        {/* HEADER */}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                router.push("/admin/companies")
              }
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#e8e3ed] bg-white text-[#6f6878] shadow-sm transition hover:text-[#5420d8]"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                Company Management
              </p>

              <h1 className="mt-1 text-[22px] font-bold tracking-[-0.035em] text-[#191621]">
                Create Company
              </h1>

              <p className="mt-1 text-[10px] text-[#918b99]">
                Add a new company to your platform.
              </p>
            </div>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mt-6 rounded-[16px] border border-[#f0d2d7] bg-[#fff5f6] px-4 py-3 text-[10px] font-medium text-[#c94152]">
            {error}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-7 grid gap-6 lg:grid-cols-[1fr_330px]"
        >
          {/* MAIN FORM */}

          <div className="space-y-6">
            {/* IDENTITY */}

            <section className="rounded-[24px] border border-[#ebe7f2] bg-white shadow-[0_8px_35px_rgba(35,20,70,0.035)]">
              <div className="border-b border-[#eeeaf3] px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#f0eaff] text-[#5420d8]">
                    <Building2 className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[13px] font-bold text-[#29232f]">
                      Company Identity
                    </h2>

                    <p className="mt-0.5 text-[9px] text-[#918b99]">
                      Basic company information & logo
                    </p>
                  </div>
                </div>
              </div>

              {/* LOGO UPLOAD SECTION */}
              <div className="border-b border-[#eeeaf3] px-6 py-5">
                <label className="mb-2 block text-[10px] font-bold text-[#443d4e]">
                  Company Logo <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="flex items-center gap-5">
                  {logoPreview ? (
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-[#e2ddec] bg-[#fcfbfd] p-1 shadow-sm">
                      <img
                        src={logoPreview}
                        alt="Logo preview"
                        className="h-full w-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-white shadow-md hover:bg-red-600 transition"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-[16px] border border-dashed border-[#d8d2e4] bg-[#fcfbfd] text-[#8d859a]">
                      <ImagePlus className="h-8 w-8 stroke-[1.5]" />
                    </div>
                  )}

                  <div className="flex-1">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] bg-[#f0eaff] px-4 py-2 text-[11px] font-semibold text-[#5420d8] transition hover:bg-[#e7ddff]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>{logo ? "Change Logo" : "Upload Logo"}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                    </label>
                    <p className="mt-1.5 text-[9px] text-[#918b99]">
                      JPG, PNG, or WebP. Maximum size 5MB.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-5 px-6 py-6 sm:grid-cols-2">
                <Input
                  label="Company Name"
                  required
                  value={name}
                  onChange={setName}
                  placeholder="Example Holdings"
                />

                <Input
                  label="Company Code"
                  required
                  value={code}
                  onChange={(value) =>
                    setCode(value.toUpperCase())
                  }
                  placeholder="COMP001"
                />

                <div>
                  <label className="mb-1.5 block text-[10px] font-bold text-[#443d4e]">
                    Company Type{" "}
                    <span className="text-[#d94b5b]">*</span>
                  </label>

                  <select
                    value={typeId}
                    onChange={(event) =>
                      setTypeId(event.target.value)
                    }
                    disabled={loadingTypes}
                    className="h-11 w-full rounded-[13px] border border-[#e7e2ec] bg-[#fcfbfd] px-3.5 text-[11px] text-[#27222f] outline-none focus:border-[#8d6ce8]"
                  >
                    <option value="">
                      {loadingTypes
                        ? "Loading..."
                        : "Select company type"}
                    </option>

                    {companyTypes.map((type) => (
                      <option
                        key={type.id}
                        value={type.id}
                      >
                        {type.name}
                      </option>
                    ))}
                  </select>
                </div>

                <Input
                  label="Generated Slug"
                  value={generatedSlug}
                  onChange={() => {}}
                  disabled
                />
              </div>
            </section>

            {/* CONTACT */}

            <section className="rounded-[24px] border border-[#ebe7f2] bg-white shadow-[0_8px_35px_rgba(35,20,70,0.035)]">
              <div className="border-b border-[#eeeaf3] px-6 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-[#eef7ff] text-[#3478bd]">
                    <Globe2 className="h-5 w-5" />
                  </div>

                  <div>
                    <h2 className="text-[13px] font-bold text-[#29232f]">
                      Contact Information
                    </h2>

                    <p className="mt-0.5 text-[9px] text-[#918b99]">
                      How customers can contact the company
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 px-6 py-6">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="company@example.com"
                    icon={<Mail className="h-3.5 w-3.5" />}
                  />

                  <Input
                    label="Phone"
                    value={phone}
                    onChange={setPhone}
                    placeholder="+94 77 123 4567"
                    icon={<Phone className="h-3.5 w-3.5" />}
                  />
                </div>

                <Input
                  label="Address"
                  value={address}
                  onChange={setAddress}
                  placeholder="Company address"
                  icon={<MapPin className="h-3.5 w-3.5" />}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <Input
                    label="City"
                    value={city}
                    onChange={setCity}
                    placeholder="Colombo"
                  />

                  <Input
                    label="Country"
                    value={country}
                    onChange={setCountry}
                    placeholder="Sri Lanka"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* PREVIEW */}

          <aside className="lg:sticky lg:top-6 lg:self-start">
            <div className="overflow-hidden rounded-[24px] border border-[#ebe7f2] bg-white shadow-[0_8px_35px_rgba(35,20,70,0.045)]">
              <div className="bg-[#191621] px-5 py-5 text-white">
                <p className="text-[8px] font-bold uppercase tracking-[0.16em] text-[#bca8f6]">
                  Live Preview
                </p>

                <p className="mt-1 text-[10px] text-[#aaa3b3]">
                  Company profile
                </p>
              </div>

              <div className="p-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-[17px] bg-[#f0eaff] text-[#5420d8]">
                  <Building2 className="h-6 w-6" />
                </div>

                <h3 className="mt-5 text-[18px] font-bold tracking-[-0.025em] text-[#191621]">
                  {name || "Company Name"}
                </h3>

                <p className="mt-1 text-[10px] text-[#918b99]">
                  {code || "COMP001"}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#f0eaff] px-2.5 py-1 text-[8px] font-bold text-[#5420d8]">
                    {companyTypes.find(
                      (item) => item.id === typeId
                    )?.name || "Company Type"}
                  </span>

                  <span className="rounded-full bg-[#eafaf2] px-2.5 py-1 text-[8px] font-bold text-[#319d6d]">
                    Active
                  </span>
                </div>

                <div className="mt-6 space-y-3 border-t border-[#eeeaf3] pt-5">
                  {email && (
                    <PreviewItem
                      icon={<Mail className="h-3.5 w-3.5" />}
                      value={email}
                    />
                  )}

                  {phone && (
                    <PreviewItem
                      icon={<Phone className="h-3.5 w-3.5" />}
                      value={phone}
                    />
                  )}

                  {city && (
                    <PreviewItem
                      icon={<MapPin className="h-3.5 w-3.5" />}
                      value={city}
                    />
                  )}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving || loadingTypes}
              className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#5420d8] text-[10px] font-bold text-white shadow-[0_12px_30px_rgba(84,32,216,0.23)] transition hover:-translate-y-0.5 hover:bg-[#4318b7] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}

              {saving
                ? "Creating Company..."
                : "Create Company"}
            </button>

            <button
              type="button"
              onClick={() =>
                router.push("/admin/companies")
              }
              className="mt-2 h-11 w-full rounded-full text-[10px] font-semibold text-[#746d7d] hover:bg-[#f2eff5]"
            >
              Cancel
            </button>
          </aside>
        </form>
      </div>
    </main>
  );
}

/* =========================================================
   INPUT
========================================================= */

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
  required = false,
  icon,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
  required?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[10px] font-bold text-[#443d4e]">
        {label}

        {required && (
          <span className="ml-1 text-[#d94b5b]">*</span>
        )}
      </label>

      <div className="relative">
        {icon && (
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#aaa2b1]">
            {icon}
          </span>
        )}

        <input
          type={type}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) =>
            onChange(event.target.value)
          }
          className={`h-11 w-full rounded-[13px] border border-[#e7e2ec] bg-[#fcfbfd] text-[11px] text-[#27222f] outline-none transition placeholder:text-[#b4aebb] focus:border-[#8d6ce8] focus:bg-white ${
            icon ? "pl-10 pr-3.5" : "px-3.5"
          } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
        />
      </div>
    </div>
  );
}

function PreviewItem({
  icon,
  value,
}: {
  icon: React.ReactNode;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2.5 text-[#777080]">
      {icon}

      <span className="truncate text-[9px]">
        {value}
      </span>
    </div>
  );
}