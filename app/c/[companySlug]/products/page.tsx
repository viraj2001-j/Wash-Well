import React from "react";
// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - START
// Added for company-specific navigation and role-based access
// ============================================================

import { requireTenantPageAccess } from "@/lib/auth/company-authorization";
import { Role } from "@/app/generated/prisma/client";
import { Package, Tag, CheckCircle2, AlertCircle } from "lucide-react";

interface SampleProduct {
  id: string;
  name: string;
  sku: string;
  category: string;
  price: string;
  status: "In Stock" | "Low Stock" | "Out of Stock";
  stockCount: number;
}

export default async function TenantProductsPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;

  // Enforce server-side page authorization for ADMIN, MANAGER, STAFF, and INVENTORY roles
  const { company, user } = await requireTenantPageAccess(companySlug, [
    Role.SUPERADMIN,
    Role.ADMIN,
    Role.MANAGER,
    Role.STAFF,
    Role.INVENTORY,
  ]);

  // Sample product catalog scoped to the tenant workspace
  const products: SampleProduct[] = [
    {
      id: "prod-001",
      name: "Premium Laundry Detergent (5L)",
      sku: "DET-5L-001",
      category: "Detergents",
      price: "$24.50",
      status: "In Stock",
      stockCount: 142,
    },
    {
      id: "prod-002",
      name: "Fabric Softener Ocean Fresh (2L)",
      sku: "SOF-2L-002",
      category: "Conditioners",
      price: "$14.00",
      status: "In Stock",
      stockCount: 88,
    },
    {
      id: "prod-003",
      name: "Stain Remover Spray (500ml)",
      sku: "STN-500-003",
      category: "Chemicals",
      price: "$9.99",
      status: "Low Stock",
      stockCount: 12,
    },
    {
      id: "prod-004",
      name: "Commercial Garment Steamer Bags",
      sku: "BAG-COM-004",
      category: "Packaging",
      price: "$45.00",
      status: "In Stock",
      stockCount: 210,
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1400px]">
        {/* Header */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2">
              <span className="rounded-md bg-[#eee8ff] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#5420d8]">
                Catalog
              </span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs font-mono text-gray-500">{company.name}</span>
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#17141f]">
              Products & Inventory
            </h1>
            <p className="mt-1.5 text-xs text-[#827a8c]">
              Catalog and supplies inventory for {company.name}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#5420d8] border border-[#e2ddec] shadow-sm">
              Total Products: {products.length}
            </span>
          </div>
        </div>

        {/* Products Table */}
        <div className="rounded-2xl border border-[#ebe7f2] bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#f8f6fc] border-b border-[#ebe7f2] text-gray-500 font-bold uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-3.5">Product Name</th>
                  <th className="px-6 py-3.5">SKU</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Price</th>
                  <th className="px-6 py-3.5">Stock Level</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebe7f2]">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#fcfbfe] transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#eee8ff] text-[#5420d8]">
                          <Package className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#17141f]">{product.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">
                            ID: {product.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 font-mono font-medium text-gray-600">
                      {product.sku}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2.5 py-0.5 text-[10px] font-semibold text-gray-700">
                        <Tag className="h-3 w-3" />
                        {product.category}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-bold text-[#17141f]">
                      {product.price}
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-700">
                      {product.stockCount} units
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          product.status === "In Stock"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}
                      >
                        {product.status === "In Stock" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        {product.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// COMPANY SIDEBAR & ROLE ACCESS - END
// ============================================================
