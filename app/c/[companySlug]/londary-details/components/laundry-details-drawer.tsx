"use client";

import React from "react";
import {
  Layers,
  Tag,
  Pencil,
  Trash2,
  X,
  FileText,
  DollarSign,
  Calendar,
} from "lucide-react";
import { ProcessItem, ServiceItem, ActiveTab } from "./types";

interface LaundryDetailsDrawerProps {
  item: ProcessItem | ServiceItem | null;
  activeTab: ActiveTab;
  onClose: () => void;
  onEdit: (item: ProcessItem | ServiceItem) => void;
  onDelete: (item: ProcessItem | ServiceItem) => void;
}

export default function LaundryDetailsDrawer({
  item,
  activeTab,
  onClose,
  onEdit,
  onDelete,
}: LaundryDetailsDrawerProps) {
  if (!item) return null;

  const isProcess = activeTab === "processes";
  const process = item as ProcessItem;
  const service = item as ServiceItem;

  const name = isProcess ? process.processName : service.serviceName;
  const categoryOrGarment = isProcess ? process.category : service.garmentType;
  const descriptionOrIncludes = isProcess ? process.description : service.includes;
  const priceDisplay = isProcess
    ? `Rs. ${process.suggestedPrice.toLocaleString()}`
    : `Rs. ${service.suggestedPrice}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-200">
        
        {/* Drawer Header */}
        <div className="flex items-start justify-between border-b border-[#f1edff] p-5 bg-[#faf9fc]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1edff] text-[#5420d8] font-bold">
              {isProcess ? <Layers className="h-6 w-6" /> : <Tag className="h-6 w-6" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#5420d8]">
                  #{item.id}
                </span>
                <span className="rounded-full bg-[#f1edff] border border-[#e2ddec] px-2.5 py-0.5 text-[9px] font-bold text-[#5420d8]">
                  {isProcess ? "Process Catalog" : "Service Package"}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900">{name}</h2>
              <p className="text-xs text-gray-500">
                {isProcess ? "Category:" : "Garment Type:"} {categoryOrGarment}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-gray-400 hover:bg-gray-200 hover:text-gray-700 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* In-Drawer Action Buttons Sub-header */}
        <div className="flex items-center gap-2 px-5 py-3 border-b border-[#f1edff] bg-white">
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 shadow-2xs transition"
          >
            <Pencil className="h-3.5 w-3.5 text-[#5420d8]" /> Edit Record
          </button>

          <button
            type="button"
            onClick={() => onDelete(item)}
            className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 shadow-2xs ml-auto transition"
          >
            <Trash2 className="h-3.5 w-3.5" /> Delete
          </button>
        </div>

        {/* Drawer Main Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* Section 1: Profile & Specification Details */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              {isProcess ? <Layers className="h-4 w-4 text-[#5420d8]" /> : <Tag className="h-4 w-4 text-[#5420d8]" />}
              {isProcess ? "Process Specifications" : "Service Package Details"}
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  {isProcess ? "Process Name" : "Service Name"}
                </span>
                <p className="font-bold text-gray-800">{name}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  {isProcess ? "Category" : "Garment Type"}
                </span>
                <p className="font-bold text-[#5420d8]">{categoryOrGarment}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Price Rate</span>
                <p className="font-mono font-bold text-emerald-600">{priceDisplay}</p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">Record ID</span>
                <p className="font-mono font-bold text-gray-800">#{item.id}</p>
              </div>
            </div>
          </div>

          {/* Section 2: Process Scope & Description */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <FileText className="h-4 w-4 text-[#5420d8]" />
              {isProcess ? "Process Description & Scope" : "Package Includes"}
            </h3>

            <div className="text-xs">
              <p className="font-medium text-gray-800 bg-white p-3 rounded-xl border border-[#e2ddec] leading-relaxed">
                {descriptionOrIncludes || "No additional description provided."}
              </p>
            </div>
          </div>

          {/* Section 3: Audit Timestamps */}
          <div className="rounded-2xl border border-[#ebe7f2] bg-[#faf9fc] p-4 space-y-3">
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5 border-b border-[#f1edff] pb-2">
              <Calendar className="h-4 w-4 text-gray-500" /> Audit Log
            </h3>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Created Date
                </span>
                <p className="font-mono text-gray-700">
                  {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "System Default"}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase">
                  Last Updated
                </span>
                <p className="font-mono text-gray-700">
                  {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "N/A"}
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
