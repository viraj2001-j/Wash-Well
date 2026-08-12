"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Check,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Upload,
  X,
} from "lucide-react";

type CompanyType = {
  id: string;
  name: string;
  code: string;
  description: string | null;
};

type FormDataState = {
  name: string;
  code: string;
  typeId: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
};

export default function CompanyForm() {
  const router = useRouter();

  const [companyTypes, setCompanyTypes] = useState<CompanyType[]>([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  const [submitting, setSubmitting] = useState(false);

const [error, setError] = useState("");
const [success, setSuccess] = useState("");
const [showToast, setShowToast] = useState(false);

  const [logo, setLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  const [form, setForm] = useState<FormDataState>({
    name: "",
    code: "",
    typeId: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    country: "Sri Lanka",
  });

  // --------------------------------------------------
  // Load company types
  // --------------------------------------------------

  useEffect(() => {
    async function loadCompanyTypes() {
      try {
        setLoadingTypes(true);

        const response = await fetch("/api/company-types");

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load company types"
          );
        }

        setCompanyTypes(data.companyTypes || []);
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load company types"
        );
      } finally {
        setLoadingTypes(false);
      }
    }

    loadCompanyTypes();
  }, []);

  // --------------------------------------------------
  // Input change
  // --------------------------------------------------

  function handleChange(
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  }

  // --------------------------------------------------
  // Logo selection
  // --------------------------------------------------

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Logo image must be smaller than 5MB.");
      return;
    }

    setLogo(file);

    const previewUrl = URL.createObjectURL(file);

    setLogoPreview(previewUrl);
  }

  // --------------------------------------------------
  // Remove logo
  // --------------------------------------------------

  function removeLogo() {
    setLogo(null);

    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoPreview("");
  }

  // --------------------------------------------------
  // Submit
  // --------------------------------------------------

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Company name is required.");
      return;
    }

    if (!form.code.trim()) {
      setError("Company code is required.");
      return;
    }

    if (!form.typeId) {
      setError("Please select a company type.");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();

      formData.append("name", form.name.trim());
      formData.append("code", form.code.trim().toUpperCase());
      formData.append("typeId", form.typeId);

      if (form.email.trim()) {
        formData.append("email", form.email.trim());
      }

      if (form.phone.trim()) {
        formData.append("phone", form.phone.trim());
      }

      if (form.address.trim()) {
        formData.append("address", form.address.trim());
      }

      if (form.city.trim()) {
        formData.append("city", form.city.trim());
      }

      if (form.country.trim()) {
        formData.append("country", form.country.trim());
      }

      if (logo) {
        formData.append("logo", logo);
      }

      const response = await fetch("/api/companies", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to create company"
        );
      }

setSuccess("Company created successfully.");
setShowToast(true);

setTimeout(() => {
  setShowToast(false);

  router.push("/admin/companies");
  router.refresh();
}, 1200);
    } catch (error) {
      console.error(error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong while creating the company."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-full bg-[#f7f6fa]">

        {/* =====================================================
    SUCCESS TOAST
====================================================== */}

{showToast && success && (
  <div className="fixed right-5 top-5 z-[100] w-[320px] animate-in slide-in-from-right-4 fade-in duration-200">

    <div className="flex items-start gap-3 rounded-[15px] border border-[#d8f0e4] bg-white p-4 shadow-[0_10px_35px_rgba(35,20,70,0.12)]">

      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-[#eafaf2] text-[#43c889]">
        <Check
          className="h-4 w-4"
          strokeWidth={2.2}
        />
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-[10px] font-bold text-[#302a39]">
          Success
        </p>

        <p className="mt-1 text-[9px] leading-relaxed text-[#918b99]">
          {success}
        </p>

      </div>

      <button
        type="button"
        onClick={() => setShowToast(false)}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#aaa5b1] transition hover:bg-[#f1edff] hover:text-[#5420d8]"
        aria-label="Close notification"
      >
        <X
          className="h-3.5 w-3.5"
          strokeWidth={2}
        />
      </button>

    </div>

  </div>
)}
      <div className="mx-auto w-full max-w-[1200px]">

        {/* =====================================================
            PAGE HEADER
        ====================================================== */}

        <div className="mb-7">

          {/* <button
            type="button"
            onClick={() => router.back()}
            className="mb-5 inline-flex items-center gap-2 text-[10px] font-semibold text-[#918b99] transition-colors duration-200 hover:text-[#5420d8]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5"
              strokeWidth={1.9}
            />
            Back
          </button> */}

          <div className="flex items-center gap-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8] shadow-[0_3px_12px_rgba(84,32,216,0.08)]">
              <Building2
                className="h-[20px] w-[20px]"
                strokeWidth={1.8}
              />
            </div>

            <div>
              <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
                Administration
              </p>

              <h1 className="text-[25px] font-bold tracking-[-0.045em] text-[#191621]">
                Create Company
              </h1>

              <p className="mt-1 text-[10px] text-[#918b99]">
                Add a new company to your platform.
              </p>
            </div>

          </div>

          
        </div>

        {/* =====================================================
            FORM
        ====================================================== */}

        <form onSubmit={handleSubmit}>

          <div className="overflow-hidden rounded-[20px] border border-[#ebe7f2] bg-white shadow-[0_5px_24px_rgba(35,20,70,0.045)]">

            {/* =================================================
                COMPANY IDENTITY
            ================================================== */}

            <section className="border-b border-[#ebe7f2] p-5 sm:p-7">

              <div className="mb-6">

                <h2 className="text-[14px] font-bold text-[#27222f]">
                  Company Identity
                </h2>

                <p className="mt-1 text-[9px] text-[#aaa5b1]">
                  Basic information about the company.
                </p>

              </div>

              <div className="grid gap-7 md:grid-cols-[160px_1fr]">

                {/* Logo */}

                <div>

                  <label className="mb-3 block text-[12px] font-semibold text-[#514a5d]">
                    Company Logo
                  </label>

                  {logoPreview ? (
                    <div className="relative">

                      <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-[15px] border border-[#ebe7f2] bg-[#faf9fc]">
                        <img
                          src={logoPreview}
                          alt="Company logo preview"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={removeLogo}
                        title="Remove logo"
                        className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-[#ebe7f2] bg-white text-[#918b99] shadow-[0_3px_10px_rgba(35,20,70,0.08)] transition-all duration-200 hover:bg-[#f1edff] hover:text-[#5420d8]"
                      >
                        <X
                          className="h-3.5 w-3.5"
                          strokeWidth={2}
                        />
                      </button>

                    </div>
                  ) : (
                    <label className="flex h-36 w-36 cursor-pointer flex-col items-center justify-center rounded-[15px] border border-dashed border-[#dcd5e8] bg-[#faf9fc] transition-all duration-200 hover:border-[#bca9ed] hover:bg-[#f1edff]">

                      <ImagePlus
                        className="mb-2 h-6 w-6 text-[#aaa5b1]"
                        strokeWidth={1.7}
                      />

                      <span className="text-[9px] font-semibold text-[#6f6879]">
                        Upload logo
                      </span>

                      <span className="mt-1 text-[8px] text-[#aaa5b1]">
                        PNG, JPG, WebP
                      </span>

                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handleLogoChange}
                      />

                    </label>
                  )}

                </div>

                {/* Main fields */}

                <div className="grid gap-5 sm:grid-cols-2">

                  <div className="sm:col-span-2">

                    <label
                      htmlFor="name"
                      className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                    >
                      Company Name
                      <span className="ml-1 text-[#d94b5b]">*</span>
                    </label>

                    <input
                      id="name"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      placeholder="e.g. BeverageBlaze"
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                    />

                  </div>

                  <div>

                    <label
                      htmlFor="code"
                      className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                    >
                      Company Code
                      <span className="ml-1 text-[#d94b5b]">*</span>
                    </label>

                    <input
                      id="code"
                      name="code"
                      value={form.code}
                      onChange={handleChange}
                      placeholder="e.g. BEV001"
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] uppercase text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                    />

                    <p className="mt-1.5 text-[8px] text-[#aaa5b1]">
                      Unique identifier for this company.
                    </p>

                  </div>

                  <div>

                    <label
                      htmlFor="typeId"
                      className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                    >
                      Company Type
                      <span className="ml-1 text-[#d94b5b]">*</span>
                    </label>

                    <select
                      id="typeId"
                      name="typeId"
                      value={form.typeId}
                      onChange={handleChange}
                      disabled={loadingTypes}
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08] disabled:cursor-not-allowed disabled:bg-[#faf9fc]"
                    >
                      <option value="">
                        {loadingTypes
                          ? "Loading company types..."
                          : "Select company type"}
                      </option>

                      {companyTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name}
                        </option>
                      ))}
                    </select>

                  </div>

                </div>

              </div>

            </section>

            {/* =================================================
                CONTACT
            ================================================== */}

            <section className="border-b border-[#ebe7f2] p-5 sm:p-7">

              <div className="mb-6">

                <h2 className="text-[14px] font-bold text-[#27222f]">
                  Contact Information
                </h2>

                <p className="mt-1 text-[9px] text-[#aaa5b1]">
                  How the company can be contacted.
                </p>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                {/* Email */}

                <div>

                  <label
                    htmlFor="email"
                    className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                  >
                    Email
                  </label>

                  <div className="relative">

                    <Mail
                      className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="company@example.com"
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                    />

                  </div>

                </div>

                {/* Phone */}

                <div>

                  <label
                    htmlFor="phone"
                    className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                  >
                    Phone
                  </label>

                  <div className="relative">

                    <Phone
                      className="pointer-events-none absolute left-4 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="077 123 4567"
                      className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white pl-10 pr-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                    />

                  </div>

                </div>

              </div>

            </section>

            {/* =================================================
                ADDRESS
            ================================================== */}

            <section className="p-5 sm:p-7">

              <div className="mb-6">

                <h2 className="text-[14px] font-bold text-[#27222f]">
                  Address
                </h2>

                <p className="mt-1 text-[9px] text-[#aaa5b1]">
                  Main business location.
                </p>

              </div>

              <div className="grid gap-5 sm:grid-cols-2">

                {/* Address */}

                <div className="sm:col-span-2">

                  <label
                    htmlFor="address"
                    className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                  >
                    Address
                  </label>

                  <div className="relative">

                    <MapPin
                      className="pointer-events-none absolute left-4 top-4 h-3.5 w-3.5 text-[#aaa5b1]"
                      strokeWidth={1.8}
                    />

                    <textarea
                      id="address"
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      rows={3}
                      placeholder="Enter company address"
                      className="w-full resize-none rounded-[13px] border border-[#e4dfeb] bg-white py-3 pl-10 pr-4 text-[10px] leading-relaxed text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                    />

                  </div>

                </div>

                {/* City */}

                <div>

                  <label
                    htmlFor="city"
                    className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                  >
                    City
                  </label>

                  <input
                    id="city"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Kurunegala"
                    className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                  />

                </div>

                {/* Country */}

                <div>

                  <label
                    htmlFor="country"
                    className="mb-2 block text-[12px] font-semibold text-[#514a5d]"
                  >
                    Country
                  </label>

                  <input
                    id="country"
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    className="h-11 w-full rounded-[13px] border border-[#e4dfeb] bg-white px-4 text-[10px] text-[#302b38] outline-none transition-all duration-200 placeholder:text-[#aaa5b1] focus:border-[#bca9ed] focus:ring-[3px] focus:ring-[#5420d8]/[0.08]"
                  />

                </div>

              </div>

            </section>

            {/* =================================================
                MESSAGES
            ================================================== */}

            {(error || success) && (
              <div className="border-t border-[#ebe7f2] px-5 py-5 sm:px-7">

                {error && (
                  <div className="rounded-[13px] border border-[#f2cfd4] bg-[#fff5f6] px-4 py-3 text-[10px] font-medium text-[#b83243]">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="flex items-center gap-2 rounded-[13px] border border-[#ccefe0] bg-[#f0fbf6] px-4 py-3 text-[10px] font-medium text-[#269768]">
                    <Check
                      className="h-3.5 w-3.5"
                      strokeWidth={2}
                    />
                    {success}
                  </div>
                )}

              </div>
            )}

            {/* =================================================
                ACTIONS
            ================================================== */}

            <div className="flex flex-col-reverse gap-3 border-t border-[#ebe7f2] bg-[#faf9fc] p-5 sm:flex-row sm:justify-end sm:px-7">

              <button
                type="button"
                disabled={submitting}
                onClick={() => router.back()}
                className="inline-flex h-10 items-center justify-center rounded-[13px] border border-[#ddd6ed] bg-white px-5 text-[10px] font-semibold text-[#6f6879] transition-all duration-200 hover:border-[#d7ccef] hover:bg-[#f1edff] hover:text-[#5420d8] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting || loadingTypes}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-[13px] bg-[#5420d8] px-6 text-[10px] font-semibold text-white shadow-[0_6px_18px_rgba(84,32,216,0.20)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#4216b5] hover:shadow-[0_9px_22px_rgba(84,32,216,0.25)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {submitting ? (
                  <>
                    <Loader2
                      className="h-3.5 w-3.5 animate-spin"
                      strokeWidth={2}
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <Upload
                      className="h-3.5 w-3.5"
                      strokeWidth={1.9}
                    />
                    Create Company
                  </>
                )}
              </button>

            </div>

          </div>

        </form>

      </div>
    </main>
  );
}
