import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import LaundryDetailsClient from "./laundry-details-client";
import { ActiveTab } from "./components/types";

export const dynamic = "force-dynamic";

type LaundryDetailsPageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    tab?: string;
    search?: string;
    filter?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

const DEFAULT_PROCESSES = [
  { processName: "Basic Stain Treatment", category: "Pre-treatment", description: "Treat light/common stains before washing", suggestedPrice: 100 },
  { processName: "Heavy Stain Treatment", category: "Pre-treatment", description: "Treatment for difficult/heavy stains", suggestedPrice: 200 },
  { processName: "Oil & Grease Treatment", category: "Pre-treatment", description: "Special treatment for oil/grease", suggestedPrice: 150 },
  { processName: "Food Stain Treatment", category: "Pre-treatment", description: "Treatment for food/beverage stains", suggestedPrice: 100 },
  { processName: "Spot Treatment", category: "Pre-treatment", description: "Treatment of a specific stained area", suggestedPrice: 100 },
  { processName: "Pre-soaking", category: "Pre-treatment", description: "Soak heavily soiled garments before washing", suggestedPrice: 150 },
  { processName: "Normal Wash", category: "Washing", description: "Standard machine washing", suggestedPrice: 150 },
  { processName: "Heavy Wash", category: "Washing", description: "Intensive washing for heavily soiled garments", suggestedPrice: 200 },
  { processName: "Delicate Wash", category: "Washing", description: "Gentle washing for sensitive fabrics", suggestedPrice: 250 },
  { processName: "Hand Wash", category: "Washing", description: "Manual washing for delicate garments", suggestedPrice: 250 },
  { processName: "Tumble Dry", category: "Drying", description: "Machine tumble drying", suggestedPrice: 100 },
  { processName: "Air Dry", category: "Drying", description: "Natural air drying", suggestedPrice: 50 },
  { processName: "Normal Ironing", category: "Ironing", description: "Standard ironing", suggestedPrice: 130 },
  { processName: "Steam Ironing", category: "Ironing", description: "Steam-based ironing", suggestedPrice: 150 },
  { processName: "Garment Pressing", category: "Ironing", description: "Professional garment pressing", suggestedPrice: 200 },
  { processName: "T-Shirt Folding", category: "Folding", description: "Neatly fold T-shirts", suggestedPrice: 30 },
  { processName: "General Folding", category: "Folding", description: "Fold normal garments", suggestedPrice: 30 },
];

const DEFAULT_SERVICES = [
  { serviceName: "Wash & Fold", garmentType: "T-Shirt", includes: "Wash + Dry + Fold", suggestedPrice: "250" },
  { serviceName: "Wash & Fold", garmentType: "Shirt", includes: "Wash + Dry + Fold", suggestedPrice: "300" },
  { serviceName: "Wash & Fold", garmentType: "Trouser", includes: "Wash + Dry + Fold", suggestedPrice: "300" },
  { serviceName: "Wash & Fold", garmentType: "Jeans", includes: "Wash + Dry + Fold", suggestedPrice: "350" },
  { serviceName: "Wash & Fold", garmentType: "Dress", includes: "Wash + Dry + Fold", suggestedPrice: "400" },
  { serviceName: "Wash & Fold", garmentType: "Saree", includes: "Wash + Dry + Fold", suggestedPrice: "500" },
  { serviceName: "Wash & Iron", garmentType: "Shirt", includes: "Wash + Dry + Iron", suggestedPrice: "400" },
  { serviceName: "Wash & Iron", garmentType: "Trouser", includes: "Wash + Dry + Iron", suggestedPrice: "400" },
  { serviceName: "Dry Cleaning", garmentType: "Suit", includes: "Dry cleaning + pressing", suggestedPrice: "900" },
  { serviceName: "Dry Cleaning", garmentType: "Saree", includes: "Dry cleaning + finishing", suggestedPrice: "800" },
];

export default async function LaundryDetailsPage({
  params,
  searchParams,
}: LaundryDetailsPageProps) {
  const { companySlug } = await params;
  const { tab, search = "", filter = "ALL", page = "1" } = await searchParams;

  const { company } = await requireTenantPageAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
    Role.DRIVER,
  ]);

  const p = prisma as any;
  const activeTab: ActiveTab = tab === "services" ? "services" : "processes";
  const currentPage = Math.max(1, Number(page) || 1);
  const skip = (currentPage - 1) * PAGE_SIZE;

  // Auto-seed initial catalog items if company catalog is completely empty
  const initialProcessCount = await p.process.count({
    where: { OR: [{ companyId: company.id }, { companyId: null }] },
  });

  if (initialProcessCount === 0) {
    try {
      await p.process.createMany({
        data: DEFAULT_PROCESSES.map((item) => ({ ...item, companyId: company.id })),
        skipDuplicates: true,
      });
    } catch {}
  }

  const initialServiceCount = await p.service.count({
    where: { OR: [{ companyId: company.id }, { companyId: null }] },
  });

  if (initialServiceCount === 0) {
    try {
      await p.service.createMany({
        data: DEFAULT_SERVICES.map((item) => ({ ...item, companyId: company.id })),
        skipDuplicates: true,
      });
    } catch {}
  }

  // Construct filters
  const processWhere: any = {
    OR: [{ companyId: company.id }, { companyId: null }],
  };

  if (filter && filter !== "ALL") {
    processWhere.category = filter;
  }

  if (search.trim()) {
    processWhere.AND = [
      {
        OR: [
          { processName: { contains: search.trim(), mode: "insensitive" } },
          { description: { contains: search.trim(), mode: "insensitive" } },
          { category: { contains: search.trim(), mode: "insensitive" } },
        ],
      },
    ];
  }

  const serviceWhere: any = {
    OR: [{ companyId: company.id }, { companyId: null }],
  };

  if (filter && filter !== "ALL") {
    serviceWhere.garmentType = filter;
  }

  if (search.trim()) {
    serviceWhere.AND = [
      {
        OR: [
          { serviceName: { contains: search.trim(), mode: "insensitive" } },
          { garmentType: { contains: search.trim(), mode: "insensitive" } },
          { includes: { contains: search.trim(), mode: "insensitive" } },
        ],
      },
    ];
  }

  // Execute database queries in parallel
  const [
    totalProcesses,
    totalServices,
    categoryRaw,
    garmentRaw,
    matchingProcessesCount,
    matchingServicesCount,
    processes,
    services,
  ] = await Promise.all([
    p.process.count({ where: { OR: [{ companyId: company.id }, { companyId: null }] } }),
    p.service.count({ where: { OR: [{ companyId: company.id }, { companyId: null }] } }),
    p.process.findMany({
      where: { OR: [{ companyId: company.id }, { companyId: null }] },
      select: { category: true },
      distinct: ["category"],
    }),
    p.service.findMany({
      where: { OR: [{ companyId: company.id }, { companyId: null }] },
      select: { garmentType: true },
      distinct: ["garmentType"],
    }),
    activeTab === "processes" ? p.process.count({ where: processWhere }) : Promise.resolve(0),
    activeTab === "services" ? p.service.count({ where: serviceWhere }) : Promise.resolve(0),
    activeTab === "processes"
      ? p.process.findMany({
          where: processWhere,
          skip,
          take: PAGE_SIZE,
          orderBy: { category: "asc" },
        })
      : Promise.resolve([]),
    activeTab === "services"
      ? p.service.findMany({
          where: serviceWhere,
          skip,
          take: PAGE_SIZE,
          orderBy: { serviceName: "asc" },
        })
      : Promise.resolve([]),
  ]);

  const categories = Array.from(new Set(categoryRaw.map((c: any) => c.category))).filter(Boolean) as string[];
  const garments = Array.from(new Set(garmentRaw.map((g: any) => g.garmentType))).filter(Boolean) as string[];

  const matchingCount = activeTab === "processes" ? matchingProcessesCount : matchingServicesCount;
  const totalPages = Math.max(1, Math.ceil(matchingCount / PAGE_SIZE));

  const stats = {
    totalProcesses,
    totalServices,
    totalCategories: categories.length,
    totalGarments: garments.length,
  };

  return (
    <div className="min-h-screen bg-[#f8f7fb] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <LaundryDetailsClient
          companySlug={companySlug}
          companyName={company.name}
          activeTab={activeTab}
          processes={processes}
          services={services}
          stats={stats}
          categories={categories}
          garments={garments}
          currentPage={currentPage}
          totalPages={totalPages}
          totalRecords={matchingCount}
          pageSize={PAGE_SIZE}
          initialSearch={search}
          initialFilter={filter}
        />
      </div>
    </div>
  );
}