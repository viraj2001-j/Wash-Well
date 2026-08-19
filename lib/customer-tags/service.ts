import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import { authorizeCompanyAccess } from "@/lib/company-users/authorization";

const DEFAULT_CUSTOMER_TAGS = [
  { name: "Default Active", color: "#10b981" },
  { name: "Inactive", color: "#6b7280" },
  { name: "All Assigned", color: "#3b82f6" },
  { name: "Premium", color: "#8b5cf6" },
  { name: "Retail", color: "#f59e0b" },
  { name: "Wholesale", color: "#ec4899" },
  { name: "Key Account", color: "#5420d8" },
  { name: "New Customer", color: "#06b6d4" },
];

export async function listCompanyCustomerTags(companySlug: string) {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
  ]);

  let tags = await prisma.customerTag.findMany({
    where: { companyId: company.id },
    orderBy: { name: "asc" },
  });

  // Seed default tags if none exist
  if (tags.length === 0) {
    await prisma.customerTag.createMany({
      data: DEFAULT_CUSTOMER_TAGS.map((t) => ({
        companyId: company.id,
        name: t.name,
        color: t.color,
      })),
      skipDuplicates: true,
    });

    tags = await prisma.customerTag.findMany({
      where: { companyId: company.id },
      orderBy: { name: "asc" },
    });
  }

  return tags;
}

export async function createCompanyCustomerTag(
  companySlug: string,
  input: { name: string; color?: string }
) {
  const { company } = await authorizeCompanyAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
  ]);

  const name = input.name.trim();
  if (!name) {
    throw new Error("Tag name is required.");
  }

  const existing = await prisma.customerTag.findUnique({
    where: {
      companyId_name: {
        companyId: company.id,
        name,
      },
    },
  });

  if (existing) {
    return existing;
  }

  return await prisma.customerTag.create({
    data: {
      companyId: company.id,
      name,
      color: input.color || "#5420d8",
    },
  });
}
