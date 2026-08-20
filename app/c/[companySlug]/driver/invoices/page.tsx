import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import DriverInvoicesClient from "./driver-invoices-client";

export const dynamic = "force-dynamic";

export default async function DriverInvoicesPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Authorization check for driver invoice page
  if (
    user.role !== Role.REP &&
    user.role !== Role.DRIVER &&
    user.role !== Role.ADMIN &&
    user.role !== Role.MANAGER &&
    user.role !== Role.SUPERADMIN
  ) {
    redirect(`/c/${companySlug}`);
  }

  return (
    <DriverInvoicesClient
      companySlug={companySlug}
      companyName={company.name}
      userRole={user.role}
      userName={user.name || user.email || "Driver"}
    />
  );
}
