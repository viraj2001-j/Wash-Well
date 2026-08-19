"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

type CustomerPaginationProps = {
  currentPage: number;
  totalPages: number;
  totalCustomers: number;
  pageSize: number;
  onPageChange: (page: number) => void;
};

export function CustomerPagination({
  currentPage,
  totalPages,
  totalCustomers,
  pageSize,
  onPageChange,
}: CustomerPaginationProps) {
  if (totalPages <= 0) return null;

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#f1edff] px-5 py-4 bg-[#faf9fc]">
      <p className="text-xs text-gray-500">
        Showing{" "}
        <span className="font-bold text-gray-800">
          {totalCustomers > 0 ? (currentPage - 1) * pageSize + 1 : 0}
        </span>{" "}
        to{" "}
        <span className="font-bold text-gray-800">
          {Math.min(currentPage * pageSize, totalCustomers)}
        </span>{" "}
        of <span className="font-bold text-gray-800">{totalCustomers}</span> customers
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter(
              (p) =>
                p === 1 ||
                p === totalPages ||
                Math.abs(p - currentPage) <= 1
            )
            .map((p, idx, arr) => {
              const prevP = arr[idx - 1];
              const showEllipsis = prevP && p - prevP > 1;
              return (
                <React.Fragment key={p}>
                  {showEllipsis && (
                    <span className="px-1 text-xs text-gray-400">...</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onPageChange(p)}
                    className={`min-w-[32px] h-8 rounded-xl text-xs font-bold transition ${
                      currentPage === p
                        ? "bg-[#5420d8] text-white shadow-xs"
                        : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {p}
                  </button>
                </React.Fragment>
              );
            })}
        </div>

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
