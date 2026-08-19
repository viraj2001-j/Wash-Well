"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import CompanyList from "./company-list";
import CompanyDrawer from "./company-drawer";

import {
  AddAdminModal,
  EditCompanyModal,
  CompanyStatusModal,
} from "./company-modals";

import { Toast } from "./company-ui";

import type {
  Company,
  CompanyDetails,
  CompanyType,
  CompanyStats,
  ToastState,
} from "./company";

/* =========================================================
   TYPES
========================================================= */

// ============================================================
// COMPANY USER MANAGEMENT - START
// Add / Update / Delete / Activate / Deactivate
// ============================================================

type AddAdminData = {
  name: string;
  email: string;
  username?: string;
  phone?: string;
  dob?: string;
  password: string;
  role?: string;
};

type EditCompanyData = {
  name: string;
  code: string;
  slug: string;
  typeId: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;

  /* Existing logo URL */
  logo: string;

  /* New uploaded image */
  logoFile: File | null;
};

type ApiResponse = {
  success?: boolean;
  message?: string;

  company?: CompanyDetails;

  companies?: Company[];

  companyTypes?: CompanyType[];

  stats?: CompanyStats;

  temporaryPassword?: string;
};

/* =========================================================
   SAFE API RESPONSE READER
========================================================= */

async function readApiResponse(
  response: Response
): Promise<ApiResponse> {
  const contentType =
    response.headers.get("content-type") || "";

  const text = await response.text();

  if (!text.trim()) {
    return {};
  }

  if (
    !contentType
      .toLowerCase()
      .includes("application/json")
  ) {
    console.error(
      "NON-JSON API RESPONSE:",
      {
        status: response.status,
        statusText: response.statusText,
        body: text,
      }
    );

    throw new Error(
      `Server returned an unexpected response (${response.status} ${response.statusText})`
    );
  }

  try {
    return JSON.parse(text) as ApiResponse;
  } catch (error) {
    console.error(
      "INVALID JSON API RESPONSE:",
      error,
      text
    );

    throw new Error(
      `Server returned invalid JSON (${response.status})`
    );
  }
}

/* =========================================================
   PAGE
========================================================= */

export default function CompaniesPage() {
  const router = useRouter();

  /* =======================================================
     ADD ADMIN
  ======================================================= */

  const [temporaryPassword, setTemporaryPassword] =
    useState<string | null>(null);

  const [showAddAdmin, setShowAddAdmin] =
    useState(false);

  const [addingAdmin, setAddingAdmin] =
    useState(false);

  /* =======================================================
     EDIT COMPANY
  ======================================================= */

  const [showEditCompany, setShowEditCompany] =
    useState(false);

  const [editingCompany, setEditingCompany] =
    useState(false);

  /* =======================================================
     STATUS
  ======================================================= */

  const [showStatusModal, setShowStatusModal] =
    useState(false);

  const [changingStatus, setChangingStatus] =
    useState(false);

  /* =======================================================
     TOAST
  ======================================================= */

  const [toast, setToast] =
    useState<ToastState>(null);

  function showToast(
    type: "success" | "error",
    message: string
  ) {
    setToast({
      type,
      message,
    });
  }

  /* =======================================================
     COMPANIES
  ======================================================= */

  const [companies, setCompanies] =
    useState<Company[]>([]);

  const [companyTypes, setCompanyTypes] =
    useState<CompanyType[]>([]);

  const [stats, setStats] =
    useState<CompanyStats>({
      total: 0,
      active: 0,
      inactive: 0,
    });

  /* =======================================================
     FILTERS
  ======================================================= */

  const [search, setSearch] =
    useState("");

  const [typeId, setTypeId] =
    useState("");

  const [status, setStatus] =
    useState("all");

  const [loading, setLoading] =
    useState(true);

  const [loadingTypes, setLoadingTypes] =
    useState(true);

  const [error, setError] =
    useState("");

  /* =======================================================
     SELECTED COMPANY
  ======================================================= */

  const [selectedCompanyId, setSelectedCompanyId] =
    useState<string | null>(null);

  const [selectedCompany, setSelectedCompany] =
    useState<CompanyDetails | null>(null);

  const [loadingDetails, setLoadingDetails] =
    useState(false);

  const [detailsError, setDetailsError] =
    useState("");

  /* =========================================================
     LOAD COMPANY TYPES
  ========================================================= */

  useEffect(() => {
    let cancelled = false;

    async function loadTypes() {
      try {
        setLoadingTypes(true);

        const response = await fetch(
          "/api/company-types",
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept: "application/json",
            },
          }
        );

        const data =
          await readApiResponse(response);

        if (!response.ok) {
          throw new Error(
            data.message ||
              `Failed to load company types (${response.status})`
          );
        }

        if (!cancelled) {
          setCompanyTypes(
            Array.isArray(data.companyTypes)
              ? data.companyTypes
              : []
          );
        }
      } catch (error) {
        console.error(
          "LOAD COMPANY TYPES ERROR:",
          error
        );

        if (!cancelled) {
          showToast(
            "error",
            error instanceof Error
              ? error.message
              : "Failed to load company types"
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

  /* =========================================================
     LOAD COMPANIES WHEN FILTER CHANGES
  ========================================================= */

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCompanies();
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [
    search,
    typeId,
    status,
  ]);

  /* =========================================================
     LOAD COMPANIES
  ========================================================= */

  async function loadCompanies() {
    try {
      setLoading(true);
      setError("");

      const params =
        new URLSearchParams();

      if (search.trim()) {
        params.set(
          "search",
          search.trim()
        );
      }

      if (typeId) {
        params.set(
          "typeId",
          typeId
        );
      }

      if (status !== "all") {
        params.set(
          "status",
          status
        );
      }

      const query =
        params.toString();

      const url = query
        ? `/api/companies?${query}`
        : "/api/companies";

      const response = await fetch(
        url,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept:
              "application/json",
          },
        }
      );

      const data =
        await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Failed to load companies (${response.status})`
        );
      }

      setCompanies(
        Array.isArray(data.companies)
          ? data.companies
          : []
      );

      setStats(
        data.stats || {
          total: 0,
          active: 0,
          inactive: 0,
        }
      );
    } catch (error) {
      console.error(
        "LOAD COMPANIES ERROR:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Failed to load companies"
      );
    } finally {
      setLoading(false);
    }
  }

  /* =========================================================
     OPEN COMPANY
  ========================================================= */

  async function openCompany(
    companyId: string
  ) {
    if (!companyId) {
      return;
    }

    setSelectedCompanyId(
      companyId
    );

    setSelectedCompany(null);
    setDetailsError("");
    setLoadingDetails(true);

    try {
      const url =
        `/api/companies/${encodeURIComponent(
          companyId
        )}`;

      const response =
        await fetch(
          url,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Accept:
                "application/json",
            },
          }
        );

      const data =
        await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          data.message ||
            `Failed to load company (${response.status})`
        );
      }

      if (!data.company) {
        throw new Error(
          "Company information was not returned by the server."
        );
      }

      setSelectedCompany(
        data.company
      );
    } catch (error) {
      console.error(
        "OPEN COMPANY ERROR:",
        error
      );

      setDetailsError(
        error instanceof Error
          ? error.message
          : "Failed to load company"
      );
    } finally {
      setLoadingDetails(false);
    }
  }

  /* =========================================================
     OPEN EDIT COMPANY
  ========================================================= */

  function openEditCompany() {
    if (!selectedCompany) {
      return;
    }

    setShowEditCompany(true);
  }

  /* =========================================================
     UPDATE COMPANY
     
     IMPORTANT:
     Uses FormData because logoFile is a File.
  ========================================================= */

  async function handleEditCompany(
    data: EditCompanyData
  ) {
    if (!selectedCompany) {
      return;
    }

    try {
      setEditingCompany(true);

      const formData = new FormData();

      formData.append(
        "name",
        data.name.trim()
      );

      formData.append(
        "code",
        data.code
          .trim()
          .toUpperCase()
      );

      formData.append(
        "slug",
        data.slug
          .trim()
          .toLowerCase()
      );

      formData.append(
        "typeId",
        data.typeId
      );

      formData.append(
        "email",
        data.email.trim()
      );

      formData.append(
        "phone",
        data.phone.trim()
      );

      formData.append(
        "address",
        data.address.trim()
      );

      formData.append(
        "city",
        data.city.trim()
      );

      formData.append(
        "country",
        data.country.trim()
      );

      /*
       * NEW IMAGE
       *
       * If the user selected a new image,
       * send the actual File.
       */
      if (data.logoFile) {
        formData.append(
          "logoFile",
          data.logoFile
        );
      } else {
        /*
         * No new image.
         *
         * Keep the existing logo URL.
         */
        formData.append(
          "logo",
          data.logo.trim()
        );
      }

      const response =
        await fetch(
          `/api/companies/${encodeURIComponent(
            selectedCompany.id
          )}`,
          {
            method: "PATCH",

            /*
             * DO NOT add Content-Type here.
             *
             * The browser automatically creates
             * the multipart/form-data boundary.
             */
            headers: {
              Accept:
                "application/json",
            },

            body: formData,
          }
        );

      const result =
        await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Failed to update company (${response.status})`
        );
      }

      showToast(
        "success",
        "Company updated successfully."
      );

      setShowEditCompany(false);

      /*
       * Refresh company list.
       */
      await loadCompanies();

      /*
       * Refresh selected company drawer.
       */
      await openCompany(
        selectedCompany.id
      );
    } catch (error) {
      console.error(
        "EDIT COMPANY ERROR:",
        error
      );

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to update company."
      );
    } finally {
      setEditingCompany(false);
    }
  }

  /* =========================================================
     OPEN STATUS MODAL
  ========================================================= */

  function openStatusModal() {
    if (!selectedCompany) {
      return;
    }

    setShowStatusModal(true);
  }

  /* =========================================================
     CHANGE COMPANY STATUS
     
     This remains JSON because there is
     no file upload here.
  ========================================================= */

  async function handleStatusChange(
    isActive: boolean
  ) {
    if (!selectedCompany) {
      return;
    }

    try {
      setChangingStatus(true);

      const response =
        await fetch(
          `/api/companies/${encodeURIComponent(
            selectedCompany.id
          )}`,
          {
            method: "PATCH",

            headers: {
              "Content-Type":
                "application/json",

              Accept:
                "application/json",
            },

            body: JSON.stringify({
              isActive,
            }),
          }
        );

      const result =
        await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Failed to change company status (${response.status})`
        );
      }

      showToast(
        "success",
        isActive
          ? "Company activated successfully."
          : "Company deactivated successfully."
      );

      setShowStatusModal(false);

      /*
       * Refresh company list.
       */
      await loadCompanies();

      /*
       * Refresh selected company.
       */
      await openCompany(
        selectedCompany.id
      );
    } catch (error) {
      console.error(
        "CHANGE COMPANY STATUS ERROR:",
        error
      );

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to change company status."
      );
    } finally {
      setChangingStatus(false);
    }
  }

  /* =========================================================
     ADD COMPANY ADMIN
  ========================================================= */

  async function handleAddAdmin(
    data: AddAdminData
  ) {
    if (!selectedCompany) {
      return;
    }

    try {
      setAddingAdmin(true);

      const response =
        await fetch(
          `/api/companies/${encodeURIComponent(
            selectedCompany.id
          )}/admin`,
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",

              Accept:
                "application/json",
            },

            body: JSON.stringify({
              name:
                data.name.trim(),

              email:
                data.email
                  .trim()
                  .toLowerCase(),

              username: data.username,
              phone: data.phone,
              dob: data.dob,

              role:
                data.role || "ADMIN",

              temporaryPassword:
                data.password,
            }),
          }
        );

      const result =
        await readApiResponse(response);

      if (!response.ok) {
        throw new Error(
          result.message ||
            `Failed to create company admin (${response.status})`
        );
      }

      if (
        result.temporaryPassword
      ) {
        setTemporaryPassword(
          result.temporaryPassword
        );
      } else {
        setTemporaryPassword(
          data.password
        );
      }

      showToast(
        "success",
        `Admin ${data.name} created successfully.`
      );

      /*
       * Refresh company details so
       * the new admin appears in the drawer.
       */
      await openCompany(
        selectedCompany.id
      );
    } catch (error) {
      console.error(
        "CREATE COMPANY ADMIN ERROR:",
        error
      );

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to create company admin."
      );
    } finally {
      setAddingAdmin(false);
    }
  }

  /* =========================================================
     OPEN ADD ADMIN
  ========================================================= */

  function openAddAdmin() {
    if (!selectedCompany) {
      return;
    }

    setTemporaryPassword(null);
    setShowAddAdmin(true);
  }

  /* =========================================================
     CLOSE ADD ADMIN
  ========================================================= */

  function closeAddAdmin() {
    setShowAddAdmin(false);
    setTemporaryPassword(null);
  }

  /* =========================================================
     CLOSE EDIT
  ========================================================= */

  function closeEditCompany() {
    if (editingCompany) {
      return;
    }

    setShowEditCompany(false);
  }

  /* =========================================================
     CLOSE STATUS
  ========================================================= */

  function closeStatusModal() {
    if (changingStatus) {
      return;
    }

    setShowStatusModal(false);
  }

  /* =========================================================
     CLOSE DRAWER
  ========================================================= */

  function closeDrawer() {
    if (
      showAddAdmin ||
      showEditCompany ||
      showStatusModal
    ) {
      return;
    }

    setSelectedCompanyId(null);
    setSelectedCompany(null);
    setDetailsError("");
    setTemporaryPassword(null);
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    <main className="min-h-full bg-[#f7f6fa]">

      {/* =====================================================
          COMPANY LIST
      ===================================================== */}

      <div className="mx-auto w-full max-w-[1500px]">

        <CompanyList
          companies={companies}
          companyTypes={companyTypes}
          stats={stats}

          search={search}
          setSearch={setSearch}

          typeId={typeId}
          setTypeId={setTypeId}

          status={status}
          setStatus={setStatus}

          loading={loading}
          loadingTypes={loadingTypes}

          error={error}

          selectedCompanyId={
            selectedCompanyId
          }

          onOpenCompany={
            openCompany
          }

          onAddCompany={() =>
            router.push(
              "/admin/companies/new"
            )
          }
        />

      </div>

      {/* =====================================================
          COMPANY DRAWER
      ===================================================== */}

      <CompanyDrawer
        selectedCompanyId={
          selectedCompanyId
        }

        selectedCompany={
          selectedCompany
        }

        loadingDetails={
          loadingDetails
        }

        detailsError={
          detailsError
        }

        onClose={
          closeDrawer
        }

        onEdit={
          openEditCompany
        }

        onStatus={
          openStatusModal
        }

        onAddAdmin={
          openAddAdmin
        }
        onRefreshDetails={() => {
          if (selectedCompanyId) {
            void openCompany(selectedCompanyId);
          }
        }}
      />

      {/* =====================================================
          EDIT COMPANY MODAL
      ===================================================== */}

      {showEditCompany &&
        selectedCompany && (
          <EditCompanyModal
            company={
              selectedCompany
            }

            companyTypes={
              companyTypes
            }

            loading={
              editingCompany
            }

            onClose={
              closeEditCompany
            }

            onSubmit={
              handleEditCompany
            }
          />
        )}

      {/* =====================================================
          COMPANY STATUS MODAL
      ===================================================== */}

      {showStatusModal &&
        selectedCompany && (
          <CompanyStatusModal
            company={
              selectedCompany
            }

            loading={
              changingStatus
            }

            onClose={
              closeStatusModal
            }

            onConfirm={
              handleStatusChange
            }
          />
        )}

      {/* =====================================================
          ADD ADMIN MODAL
      ===================================================== */}

      {showAddAdmin &&
        selectedCompany && (
          <AddAdminModal
            company={
              selectedCompany
            }

            loading={
              addingAdmin
            }

            temporaryPassword={
              temporaryPassword
            }

            onClose={
              closeAddAdmin
            }

            onSubmit={
              handleAddAdmin
            }
          />
        )}

      {/* =====================================================
          TOAST
      ===================================================== */}

      {toast && (
        <Toast
          type={
            toast.type
          }

          message={
            toast.message
          }

          onClose={() =>
            setToast(null)
          }
        />
      )}

    </main>
  );
}