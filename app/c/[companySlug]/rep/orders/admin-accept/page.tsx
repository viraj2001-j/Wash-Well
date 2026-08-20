import prisma from "@/lib/db";
import OrderDrawerWrapper from "./order-drawer-wrapper";

interface PageProps {
  params: Promise<{ companySlug: string }>;
  searchParams?: Promise<{
    page?: string;
    limit?: string;
    search?: string;
    status?: string;
  }>;
}

export default async function OrdersPage({ params, searchParams }: PageProps) {
  const { companySlug } = await params;
  const sParams = searchParams ? await searchParams : {};

  const page = Math.max(1, Number(sParams?.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(sParams?.limit) || 50));
  const search = sParams?.search?.trim() || "";
  const statusFilter = sParams?.status || "ALL";

  const company = await prisma.company.findUnique({
    where: { slug: companySlug },
  });

  if (!company) {
    return (
      <div className="p-8 text-red-500 font-bold">
        Company not found for slug: {companySlug}
      </div>
    );
  }

  const p = prisma as any;

  // Build count and filter conditions
  const whereClause: any = { companyId: company.id };

  if (search) {
    whereClause.OR = [
      { id: { contains: search, mode: "insensitive" } },
      { customer: { name: { contains: search, mode: "insensitive" } } },
      { customer: { code: { contains: search, mode: "insensitive" } } },
      { customer: { phone: { contains: search, mode: "insensitive" } } },
    ];
  }

  if (statusFilter !== "ALL") {
    whereClause.status = statusFilter;
  }

  // Calculate Metrics Across Whole Tenant
  const [
    totalOrders,
    pendingOrders,
    processingOrders,
    readyOrders,
    completedOrders,
    filteredCount,
  ] = await Promise.all([
    p.order.count({ where: { companyId: company.id } }),
    p.order.count({
      where: {
        companyId: company.id,
        status: { in: ["PENDING", "ACCEPT"] },
      },
    }),
    p.order.count({ where: { companyId: company.id, status: "PROCESSING" } }),
    p.order.count({ where: { companyId: company.id, status: "READY" } }),
    p.order.count({ where: { companyId: company.id, status: "COMPLETED" } }),
    p.order.count({ where: whereClause }),
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCount / limit));
  const currentPage = Math.min(page, totalPages);
  const skip = (currentPage - 1) * limit;

  // Fetch Paginated Orders (50 per page)
  const orders = await p.order.findMany({
    where: whereClause,
    include: {
      customer: true,
      user: true,
      items: {
        include: {
          process: true,
          service: true,
        },
      },
      invoices: true,
      receivedPayments: true,
    },
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
  });

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 bg-gray-50/50 min-h-screen">
      {/* Top Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Admin Accept Orders
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage and review orders awaiting admin acceptance for {company.name}.
          </p>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold text-gray-400 uppercase tracking-wider">
            Total Orders
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 sm:mt-4">
            {totalOrders}
          </h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold text-amber-500 uppercase tracking-wider">
            Pending / Accepted
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 sm:mt-4">
            {pendingOrders}
          </h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold text-blue-500 uppercase tracking-wider">
            Processing
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 sm:mt-4">
            {processingOrders}
          </h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold text-indigo-500 uppercase tracking-wider">
            Ready
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 sm:mt-4">
            {readyOrders}
          </h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col justify-between">
          <span className="text-[10px] sm:text-[11px] font-bold text-emerald-500 uppercase tracking-wider">
            Completed
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-gray-900 mt-2 sm:mt-4">
            {completedOrders}
          </h3>
        </div>
      </div>

      {/* Orders Table & Drawer Container */}
      <OrderDrawerWrapper
        orders={JSON.parse(JSON.stringify(orders))}
        company={JSON.parse(JSON.stringify(company))}
        currentPage={currentPage}
        totalPages={totalPages}
        totalOrders={filteredCount}
        pageSize={limit}
        initialSearch={search}
        initialStatus={statusFilter}
      />
    </div>
  );
}