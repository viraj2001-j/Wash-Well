import { requireTenantAccessBySlug } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { redirect } from "next/navigation";
import ReadyOrdersClient from "./ready-orders-client";

export const dynamic = "force-dynamic";

export default async function ReadyOrdersPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  const { company, user } = await requireTenantAccessBySlug(companySlug);

  // Authorization check (Admin, Manager, Superadmin)
  if (
    user.role !== Role.SUPERADMIN &&
    user.role !== Role.ADMIN &&
    user.role !== Role.MANAGER
  ) {
    redirect(`/c/${companySlug}`);
  }

  const p = prisma as any;

  // Query processing & ready orders for admin management
  const ordersRaw = await p.order.findMany({
    where: {
      companyId: company.id,
      status: { in: ["PROCESSING", "READY"] },
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      customer: {
        include: {
          routeCustomers: {
            include: {
              route: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                },
              },
            },
          },
        },
      },
      items: {
        include: {
          process: true,
          service: true,
        },
      },
      invoices: true,
    },
    orderBy: { updatedAt: "desc" },
  });

  const orders = JSON.parse(JSON.stringify(ordersRaw));

  return (
    <ReadyOrdersClient
      companySlug={companySlug}
      companyName={company.name}
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      }}
      initialOrders={orders}
    />
  );
}
