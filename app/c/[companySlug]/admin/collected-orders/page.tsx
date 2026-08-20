import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import CollectedOrdersClient from "./collected-orders-client";

export const dynamic = "force-dynamic";

export default async function CollectedOrdersPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Authorization check for Collected Orders page
  if (
    user.role !== Role.SUPERADMIN &&
    user.role !== Role.ADMIN &&
    user.role !== Role.MANAGER
  ) {
    redirect(`/c/${companySlug}`);
  }

  return (
    <CollectedOrdersClient
      companySlug={companySlug}
      companyName={company.name}
    />
  );
}
