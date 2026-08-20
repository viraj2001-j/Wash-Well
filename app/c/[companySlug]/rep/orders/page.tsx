import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import prisma from "@/lib/db";
import { Role } from "@/app/generated/prisma/client";
import OrdersClient from "./orders-client";

export const dynamic = "force-dynamic";

type OrdersPageProps = {
  params: Promise<{ companySlug: string }>;
  searchParams: Promise<{
    search?: string;
    status?: string;
    page?: string;
  }>;
};

const PAGE_SIZE = 50;

const DEFAULT_PROCESSES = [
  { id: 1, processName: "Basic Stain Treatment", category: "Pre-treatment", description: "Treat light/common stains before washing", suggestedPrice: 100 },
  { id: 2, processName: "Heavy Stain Treatment", category: "Pre-treatment", description: "Treatment for difficult/heavy stains", suggestedPrice: 200 },
  { id: 3, processName: "Oil & Grease Treatment", category: "Pre-treatment", description: "Special treatment for oil/grease", suggestedPrice: 150 },
  { id: 4, processName: "Food Stain Treatment", category: "Pre-treatment", description: "Treatment for food/beverage stains", suggestedPrice: 100 },
  { id: 5, processName: "Spot Treatment", category: "Pre-treatment", description: "Treatment of a specific stained area", suggestedPrice: 100 },
  { id: 6, processName: "Pre-soaking", category: "Pre-treatment", description: "Soak heavily soiled garments before washing", suggestedPrice: 150 },
  { id: 7, processName: "Normal Wash", category: "Washing", description: "Standard machine washing", suggestedPrice: 150 },
  { id: 8, processName: "Heavy Wash", category: "Washing", description: "Intensive washing for heavily soiled garments", suggestedPrice: 200 },
  { id: 9, processName: "Delicate Wash", category: "Washing", description: "Gentle washing for sensitive fabrics", suggestedPrice: 250 },
  { id: 10, processName: "Hand Wash", category: "Washing", description: "Manual washing for delicate garments", suggestedPrice: 250 },
  { id: 11, processName: "Tumble Dry", category: "Drying", description: "Machine tumble drying", suggestedPrice: 100 },
  { id: 12, processName: "Air Dry", category: "Drying", description: "Natural air drying", suggestedPrice: 50 },
  { id: 13, processName: "Normal Ironing", category: "Ironing", description: "Standard ironing", suggestedPrice: 130 },
  { id: 14, processName: "Steam Ironing", category: "Ironing", description: "Steam-based ironing", suggestedPrice: 150 },
  { id: 15, processName: "Garment Pressing", category: "Ironing", description: "Professional garment pressing", suggestedPrice: 200 },
  { id: 16, processName: "T-Shirt Folding", category: "Folding", description: "Neatly fold T-shirts", suggestedPrice: 30 },
  { id: 17, processName: "General Folding", category: "Folding", description: "Fold normal garments", suggestedPrice: 30 },
];

const DEFAULT_SERVICES = [
  { id: 1, serviceName: "Wash & Fold", garmentType: "Shirts & T-Shirts", includes: "Wash, Dry, Fold", suggestedPrice: "350" },
  { id: 2, serviceName: "Wash & Fold", garmentType: "Trousers & Jeans", includes: "Wash, Dry, Fold", suggestedPrice: "400" },
  { id: 3, serviceName: "Wash & Iron", garmentType: "Formal Shirt", includes: "Wash, Steam Iron", suggestedPrice: "450" },
  { id: 4, serviceName: "Wash & Iron", garmentType: "Trousers & Suits", includes: "Wash, Press, Hanger", suggestedPrice: "600" },
  { id: 5, serviceName: "Dry Cleaning", garmentType: "Suit 2-Piece", includes: "Dry Clean, Press, Cover", suggestedPrice: "1,200" },
  { id: 6, serviceName: "Dry Cleaning", garmentType: "Saree / Silk", includes: "Gentle Clean, Steam Press", suggestedPrice: "1,500" },
];

export default async function RepOrdersPage({
  params,
  searchParams,
}: OrdersPageProps) {
  const { companySlug } = await params;
  const { search = "", status = "ALL", page = "1" } = await searchParams;

  const access = await requireTenantPageAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.CASHIER,
    Role.INVENTORY,
    Role.REP,
    Role.DRIVER,
  ]);

  const { company, user, isSuperAdminOverride } = access;
  const userRole = access.companyUser?.role || user.role;
  const isRep = userRole === Role.REP && !isSuperAdminOverride;

  const p = prisma as any;
  const currentPage = Math.max(1, Number(page) || 1);
  const skip = (currentPage - 1) * PAGE_SIZE;

  // Construct filters
  const whereClause: any = {
    companyId: company.id,
  };

  // If REP user, restrict orders to those created by the REP or assigned to their routes/customers
  if (isRep) {
    const assignedRoutes = await p.route.findMany({
      where: {
        companyId: company.id,
        OR: [{ primaryRepId: user.id }, { backupRepId: user.id }],
      },
      select: { id: true },
    });
    const routeIds = assignedRoutes.map((r: any) => r.id);

    whereClause.OR = [
      { userId: user.id },
      {
        customer: {
          routeCustomers: {
            some: { routeId: { in: routeIds } },
          },
        },
      },
    ];
  }

  if (status && status !== "ALL") {
    whereClause.status = status;
  }

  if (search.trim()) {
    whereClause.AND = [
      {
        OR: [
          { customer: { name: { contains: search.trim(), mode: "insensitive" } } },
          { customer: { code: { contains: search.trim(), mode: "insensitive" } } },
          { customer: { phone: { contains: search.trim(), mode: "insensitive" } } },
          { id: { contains: search.trim(), mode: "insensitive" } },
        ],
      },
    ];
  }

  // Fetch data in parallel
  const [
    totalOrdersCount,
    pendingCount,
    processingCount,
    readyCount,
    completedCount,
    matchingOrdersCount,
    orders,
    customers,
    processesRaw,
    servicesRaw,
  ] = await Promise.all([
    p.order.count({ where: { companyId: company.id } }),
    p.order.count({ where: { companyId: company.id, status: "PENDING" } }),
    p.order.count({ where: { companyId: company.id, status: "PROCESSING" } }),
    p.order.count({ where: { companyId: company.id, status: "READY" } }),
    p.order.count({ where: { companyId: company.id, status: "COMPLETED" } }),
    p.order.count({ where: whereClause }),
    p.order.findMany({
      where: whereClause,
      skip,
      take: PAGE_SIZE,
      include: {
        customer: {
          select: {
            id: true,
            code: true,
            name: true,
            phone: true,
            city: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        items: {
          include: {
            process: true,
            service: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    p.customer.findMany({
      where: {
        companyId: company.id,
        isActive: true,
      },
      select: {
        id: true,
        code: true,
        name: true,
        phone: true,
        city: true,
      },
      orderBy: { code: "asc" },
    }),
    p.process.findMany({ orderBy: { category: "asc" } }),
    p.service.findMany({ orderBy: { serviceName: "asc" } }),
  ]);

  const processes = processesRaw && processesRaw.length > 0 ? processesRaw : DEFAULT_PROCESSES;
  const services = servicesRaw && servicesRaw.length > 0 ? servicesRaw : DEFAULT_SERVICES;

  const totalPages = Math.max(1, Math.ceil(matchingOrdersCount / PAGE_SIZE));

  const stats = {
    totalOrders: totalOrdersCount,
    pendingOrders: pendingCount,
    processingOrders: processingCount,
    readyOrders: readyCount,
    completedOrders: completedCount,
  };

  return (
    <div className="min-h-screen bg-[#f8f7fb] p-4 md:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px]">
        <OrdersClient
          companySlug={companySlug}
          companyName={company.name}
          processes={JSON.parse(JSON.stringify(processes))}
          services={JSON.parse(JSON.stringify(services))}
          customers={JSON.parse(JSON.stringify(customers))}
          orders={JSON.parse(JSON.stringify(orders))}
          stats={stats}
          currentPage={currentPage}
          totalPages={totalPages}
          totalOrders={matchingOrdersCount}
          pageSize={PAGE_SIZE}
          initialSearch={search}
          initialStatus={status}
        />
      </div>
    </div>
  );
}