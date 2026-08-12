"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import CompanyList from "./company-list";
import CompanyDrawer from "./company-drawer";

import {
  EditCompanyModal,
  StatusConfirmModal,
} from "./company-modals";

import {
  Toast,
} from "./company-ui";

import type {
  Company,
  CompanyDetails,
  CompanyType,
  Stats,
  ToastState,
} from "./company-types";

export default function CompaniesPage() {
  const router = useRouter();

  /* =========================================================
     MODALS
  ========================================================= */

  const [showEdit, setShowEdit] =
    useState(false);

  const [showStatusConfirm, setShowStatusConfirm] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  const [changingStatus, setChangingStatus] =
    useState(false);

  /* =========================================================
     TOAST
  ========================================================= */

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

  /* =========================================================
     COMPANIES
  ========================================================= */

  const [companies, setCompanies] =
    useState<Company[]>([]);

  const [companyTypes, setCompanyTypes] =
    useState<CompanyType[]>([]);

  const [stats, setStats] =
    useState<Stats>({
      total: 0,
      active: 0,
      inactive: 0,
    });

  /* =========================================================
     FILTERS
  ========================================================= */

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

  /* =========================================================
     SELECTED COMPANY
  ========================================================= */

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
    async function loadTypes() {
      try {
        setLoadingTypes(true);

        const response = await fetch(
          "/api/company-types",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message ||
              "Failed to load company types"
          );
        }

        setCompanyTypes(
          data?.companyTypes || []
        );
      } catch (error) {
        console.error(
          "LOAD COMPANY TYPES ERROR:",
          error
        );

        showToast(
          "error",
          error instanceof Error
            ? error.message
            : "Failed to load company types"
        );
      } finally {
        setLoadingTypes(false);
      }
    }

    loadTypes();
  }, []);

  /* =========================================================
     LOAD COMPANIES
  ========================================================= */

  useEffect(() => {
    const timer = setTimeout(
      loadCompanies,
      250
    );

    return () =>
      clearTimeout(timer);
  }, [
    search,
    typeId,
    status,
  ]);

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

      const response = await fetch(
        `/api/companies?${params.toString()}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            `Failed to load companies (${response.status})`
        );
      }

      setCompanies(
        data?.companies || []
      );

      setStats(
        data?.stats || {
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
    setSelectedCompanyId(
      companyId
    );

    setSelectedCompany(null);
    setDetailsError("");
    setLoadingDetails(true);

    try {
      const response = await fetch(
        `/api/companies/${companyId}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to load company"
        );
      }

      if (!data?.company) {
        throw new Error(
          "Company information was not returned"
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
     UPDATE COMPANY
  ========================================================= */

  async function handleUpdateCompany(
    formData: FormData
  ) {
    if (!selectedCompany) {
      return;
    }

    try {
      setSaving(true);

      const response = await fetch(
        `/api/companies/${selectedCompany.id}`,
        {
          method: "PATCH",
          body: formData,
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to update company"
        );
      }

      if (!data?.company) {
        throw new Error(
          "Updated company was not returned"
        );
      }

      setSelectedCompany(
        data.company
      );

      setShowEdit(false);

      showToast(
        "success",
        "Company updated successfully."
      );

      await loadCompanies();
    } catch (error) {
      console.error(
        "UPDATE COMPANY ERROR:",
        error
      );

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to update company"
      );
    } finally {
      setSaving(false);
    }
  }

  /* =========================================================
     CHANGE STATUS
  ========================================================= */

  async function handleChangeStatus() {
    if (!selectedCompany) {
      return;
    }

    try {
      setChangingStatus(true);

      const newStatus =
        !selectedCompany.isActive;

      const formData =
        new FormData();

      formData.append(
        "isActive",
        String(newStatus)
      );

      const response = await fetch(
        `/api/companies/${selectedCompany.id}`,
        {
          method: "PATCH",
          body: formData,
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data?.message ||
            "Failed to change company status"
        );
      }

      if (!data?.company) {
        throw new Error(
          "Updated company was not returned"
        );
      }

      const wasActive =
        selectedCompany.isActive;

      setSelectedCompany(
        data.company
      );

      setShowStatusConfirm(false);

      showToast(
        "success",
        wasActive
          ? `${selectedCompany.name} has been deactivated.`
          : `${selectedCompany.name} has been activated.`
      );

      await loadCompanies();
    } catch (error) {
      console.error(
        "CHANGE COMPANY STATUS ERROR:",
        error
      );

      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Failed to change company status"
      );
    } finally {
      setChangingStatus(false);
    }
  }

  /* =========================================================
     CLOSE DRAWER
  ========================================================= */

  function closeDrawer() {
    if (
      showEdit ||
      showStatusConfirm
    ) {
      return;
    }

    setSelectedCompanyId(null);
    setSelectedCompany(null);
    setDetailsError("");
  }

  /* =========================================================
     RENDER
  ========================================================= */

  return (
    

    <main className="min-h-full bg-[#f7f6fa]">
      <div className="mx-auto w-full max-w-[1500px]">

        {/* <div className="mb-7">
          <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
            Management
          </p>

          <h1 className="text-[28px] font-bold tracking-[-0.045em] text-[#17141f]">
            Companies
          </h1>

          <p className="mt-1.5 text-[11px] text-[#918b99]">
            Manage companies, company types, and their current status.
          </p>
        </div> */}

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
          onOpenCompany={openCompany}
          onAddCompany={() =>
            router.push(
              "/admin/companies/new"
            )
          }
        />

      </div>

      {/* DRAWER */}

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
        onClose={closeDrawer}
        onEdit={() =>
          setShowEdit(true)
        }
        onStatus={() =>
          setShowStatusConfirm(true)
        }
      />

      {/* EDIT */}

      {showEdit &&
        selectedCompany && (
          <EditCompanyModal
            company={
              selectedCompany
            }
            companyTypes={
              companyTypes
            }
            saving={saving}
            onClose={() =>
              setShowEdit(false)
            }
            onSubmit={
              handleUpdateCompany
            }
          />
        )}

      {/* STATUS */}

      {showStatusConfirm &&
        selectedCompany && (
          <StatusConfirmModal
            company={
              selectedCompany
            }
            changing={
              changingStatus
            }
            onCancel={() =>
              setShowStatusConfirm(
                false
              )
            }
            onConfirm={
              handleChangeStatus
            }
          />
        )}

      {/* TOAST */}

      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={() =>
            setToast(null)
          }
        />
      )}
    </main>
  );

}