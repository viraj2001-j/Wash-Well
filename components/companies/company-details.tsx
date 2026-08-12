"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  CheckCircle2,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";

type CompanyUser = {
  id: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
};

type Company = {
  id: string;
  name: string;
  code: string;
  logo: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  city: string | null;
  country: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;

  type: {
    id: string;
    name: string;
    code: string;
    description: string | null;
  };

  users: CompanyUser[];

  _count: {
    users: number;
  };
};

export default function CompanyDetails({
  companyId,
}: {
  companyId: string;
}) {
  const router = useRouter();

  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadCompany() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/companies/${companyId}`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load company"
          );
        }

        setCompany(data.company);
      } catch (error) {
        console.error(error);

        setError(
          error instanceof Error
            ? error.message
            : "Failed to load company"
        );
      } finally {
        setLoading(false);
      }
    }

    loadCompany();
  }, [companyId]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f7f7f5] px-6 py-8">
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="mb-8 h-5 w-20 rounded bg-gray-200" />

            <div className="mb-8 h-24 rounded-3xl bg-gray-200" />

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="h-80 rounded-3xl bg-gray-200" />
              <div className="h-80 rounded-3xl bg-gray-200 lg:col-span-2" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !company) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f7f5] px-6">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <XCircle className="h-6 w-6 text-red-500" />
          </div>

          <h1 className="text-xl font-semibold text-gray-950">
            Unable to load company
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {error || "Company not found"}
          </p>

          <button
            onClick={() => router.push("/admin/companies")}
            className="mt-6 rounded-xl bg-gray-950 px-5 py-2.5 text-sm font-medium text-white"
          >
            Back to Companies
          </button>
        </div>
      </main>
    );
  }

  const formattedCreatedAt = new Intl.DateTimeFormat(
    "en-US",
    {
      dateStyle: "medium",
      timeStyle: "short",
    }
  ).format(new Date(company.createdAt));

  return (
    <main className="min-h-screen bg-[#f7f7f5] px-6 py-8">
      <div className="mx-auto max-w-6xl">
        {/* Back */}
        <button
          onClick={() => router.push("/admin/companies")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-gray-950"
        >
          <ArrowLeft className="h-4 w-4" />
          Companies
        </button>

        {/* Header */}
        <section className="mb-6 overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.04)]">
          <div className="p-7 sm:p-9">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-5">
                {company.logo ? (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                    <img
                      src={company.logo}
                      alt={company.name}
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gray-950 text-white">
                    <Building2 className="h-8 w-8" />
                  </div>
                )}

                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-3xl font-semibold tracking-tight text-gray-950">
                      {company.name}
                    </h1>

                    {company.isActive ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                        <XCircle className="h-3.5 w-3.5" />
                        Inactive
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500">
                    <span className="font-medium text-gray-700">
                      {company.code}
                    </span>

                    <span>•</span>

                    <span>{company.type.name}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() =>
                  router.push(
                    `/admin/companies/${company.id}/edit`
                  )
                }
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                <Pencil className="h-4 w-4" />
                Edit Company
              </button>
            </div>
          </div>
        </section>

        {/* Main grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Company information */}
          <section className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                <Building2 className="h-5 w-5 text-gray-700" />
              </div>

              <div>
                <h2 className="font-semibold text-gray-950">
                  Company Information
                </h2>

                <p className="text-xs text-gray-500">
                  Business details
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <InfoRow
                label="Company Name"
                value={company.name}
              />

              <InfoRow
                label="Company Code"
                value={company.code}
              />

              <InfoRow
                label="Company Type"
                value={company.type.name}
              />

              <InfoRow
                label="Country"
                value={company.country}
              />
            </div>
          </section>

          {/* Contact */}
          <section className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm lg:col-span-2">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100">
                <MapPin className="h-5 w-5 text-gray-700" />
              </div>

              <div>
                <h2 className="font-semibold text-gray-950">
                  Contact Information
                </h2>

                <p className="text-xs text-gray-500">
                  Company contact details
                </p>
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <ContactItem
                icon={<Mail className="h-4 w-4" />}
                label="Email"
                value={company.email}
              />

              <ContactItem
                icon={<Phone className="h-4 w-4" />}
                label="Phone"
                value={company.phone}
              />

              <ContactItem
                icon={<MapPin className="h-4 w-4" />}
                label="City"
                value={company.city}
              />

              <ContactItem
                icon={<MapPin className="h-4 w-4" />}
                label="Address"
                value={company.address}
              />
            </div>
          </section>

          {/* Stats */}
          <section className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm lg:col-span-3">
            <div className="mb-6">
              <h2 className="font-semibold text-gray-950">
                Company Overview
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Current platform statistics
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={<Users className="h-5 w-5" />}
                label="Users"
                value={company._count.users}
              />

              <StatCard
                icon={<ShieldCheck className="h-5 w-5" />}
                label="Status"
                value={company.isActive ? "Active" : "Inactive"}
              />

              <StatCard
                icon={<Building2 className="h-5 w-5" />}
                label="Business Type"
                value={company.type.name}
              />

              <StatCard
                icon={<CalendarDays className="h-5 w-5" />}
                label="Created"
                value={formattedCreatedAt}
              />
            </div>
          </section>

          {/* Users */}
          <section className="rounded-3xl border border-gray-200 bg-white shadow-sm lg:col-span-3">
            <div className="flex items-center justify-between border-b border-gray-100 p-7">
              <div>
                <h2 className="font-semibold text-gray-950">
                  Company Users
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Users assigned to this company
                </p>
              </div>

              <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-gray-100 px-3 text-sm font-semibold text-gray-700">
                {company._count.users}
              </div>
            </div>

            {company.users.length === 0 ? (
              <div className="p-12 text-center">
                <UserRound className="mx-auto h-8 w-8 text-gray-300" />

                <p className="mt-3 text-sm font-medium text-gray-600">
                  No users assigned
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {company.users.map((companyUser) => (
                  <div
                    key={companyUser.id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100">
                        <UserRound className="h-5 w-5 text-gray-600" />
                      </div>

                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {companyUser.user.name ||
                            "Unnamed User"}
                        </p>

                        <p className="mt-0.5 text-xs text-gray-500">
                          {companyUser.user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                        {companyUser.role}
                      </span>

                      {companyUser.isActive ? (
                        <span className="text-xs font-medium text-green-600">
                          Active
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-gray-400">
                          Inactive
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: string | null;
}) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-sm font-medium text-gray-900">
        {value || "Not provided"}
      </p>
    </div>
  );
}

function ContactItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | null;
}) {
  return (
    <div className="flex gap-3">
      <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-medium text-gray-900">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-gray-50/70 p-5">
      <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-white text-gray-600 shadow-sm">
        {icon}
      </div>

      <p className="text-xs font-medium text-gray-400">
        {label}
      </p>

      <p className="mt-1 text-lg font-semibold text-gray-950">
        {value}
      </p>
    </div>
  );
}