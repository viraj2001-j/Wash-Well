"use client";

import React from "react";
import { Eye, Edit, Trash2 } from "lucide-react";
import { ProcessItem, ServiceItem, ActiveTab } from "./types";

type LaundryTableProps = {
  activeTab: ActiveTab;
  items: (ProcessItem | ServiceItem)[];
  selectedItemId?: number | null;
  onRowClick: (item: ProcessItem | ServiceItem) => void;
  onEdit: (item: ProcessItem | ServiceItem) => void;
  onDelete: (item: ProcessItem | ServiceItem) => void;
};

export function LaundryTable({
  activeTab,
  items,
  selectedItemId,
  onRowClick,
  onEdit,
  onDelete,
}: LaundryTableProps) {
  const isProcess = activeTab === "processes";

  return (
    <div className="rounded-2xl border border-[#ebe7f2] bg-white shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#faf9fc] border-b border-[#ebe7f2] text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">{isProcess ? "Process Name" : "Service Name"}</th>
              <th className="py-3 px-4">{isProcess ? "Category" : "Garment Type"}</th>
              <th className="py-3 px-4">{isProcess ? "Description" : "Package Includes"}</th>
              <th className="py-3 px-4 text-right">Price Rate (LKR)</th>
              <th className="py-3 px-4 text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#f1edff] text-xs">
            {items.length > 0 ? (
              items.map((item) => {
                const process = item as ProcessItem;
                const service = item as ServiceItem;
                const isSelected = selectedItemId === item.id;

                const name = isProcess ? process.processName : service.serviceName;
                const categoryOrGarment = isProcess ? process.category : service.garmentType;
                const descOrIncludes = isProcess ? process.description : service.includes;
                const price = isProcess
                  ? `Rs. ${process.suggestedPrice.toLocaleString()}`
                  : `Rs. ${service.suggestedPrice}`;

                return (
                  <tr
                    key={item.id}
                    onClick={() => onRowClick(item)}
                    className={`hover:bg-[#f1edff]/40 cursor-pointer transition ${
                      isSelected ? "bg-[#f1edff]/70" : ""
                    }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-[#5420d8]">#{item.id}</td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{name}</td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#f1edff] text-[#5420d8]">
                        {categoryOrGarment}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-gray-600 truncate max-w-xs font-medium">
                      {descOrIncludes || "—"}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-emerald-600">
                      {price}
                    </td>
                    <td
                      className="py-3.5 px-4 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => onRowClick(item)}
                          title="View Details"
                          className="p-1.5 text-gray-400 hover:text-[#5420d8] hover:bg-[#f1edff] rounded-lg transition"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(item)}
                          title="Edit Record"
                          className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item)}
                          title="Delete Record"
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6} className="py-12 text-center text-gray-400 italic">
                  No records found matching your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
