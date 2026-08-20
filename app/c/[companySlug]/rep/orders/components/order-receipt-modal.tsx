"use client";

import React from "react";
import { Printer, Share2, X, CheckCircle, Store, Calendar, Clock, User, Phone, MapPin, FileText } from "lucide-react";
import { OrderRecord } from "./types";

type OrderReceiptModalProps = {
  isOpen: boolean;
  onClose: () => void;
  companyName: string;
  order: any | null;
  onError: (msg: string) => void;
};

export function OrderReceiptModal({
  isOpen,
  onClose,
  companyName,
  order,
  onError,
}: OrderReceiptModalProps) {
  if (!isOpen || !order) return null;

  const orderId = order.code || `ORD-${String(order.id).slice(-6).toUpperCase()}`;
  const createdAt = order.createdAt ? new Date(order.createdAt) : new Date();
  const formattedDate = createdAt.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const formattedTime = createdAt.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const customerName = order.customer?.name || "Valued Customer";
  const customerPhone = order.customer?.phone || "";
  const customerAddress = order.customer?.address || order.customer?.city || "";
  const orderNotes = order.notes || "";
  const items = order.items || [];

  // Helper to format item display name
  const getItemName = (item: any) => {
    if (item.process) {
      return item.process.processName || item.process.name || "Process Item";
    }
    if (item.service) {
      const sName = item.service.serviceName || item.service.name || "";
      const gType = item.service.garmentType || "";
      return sName && gType ? `${sName} - ${gType}` : sName || gType || "Service Item";
    }
    return item.name || "Laundry Item";
  };

  const getItemCategory = (item: any) => {
    if (item.process) return item.process.category || "Process";
    if (item.service) return item.service.includes || "Service";
    return item.subtitle || "Item";
  };

  // Print Receipt Handler
  const handlePrint = () => {
    window.print();
  };

  // Normalize Sri Lankan and International Phone Numbers
  const normalizePhone = (phoneInput: string): string | null => {
    if (!phoneInput || !phoneInput.trim()) return null;
    let clean = phoneInput.trim().replace(/\D/g, "");
    if (!clean) return null;

    // 0771234567 -> 94771234567
    if (clean.startsWith("0")) {
      clean = "94" + clean.slice(1);
    } else if (clean.length === 9 && !clean.startsWith("94")) {
      // 771234567 -> 94771234567
      clean = "94" + clean;
    }
    // 94771234567 & +94771234567 both resolve to 94771234567

    if (clean.length < 9 || clean.length > 15) return null;
    return clean;
  };

  // Compute WhatsApp Message URL using official wa.me format
  const getWhatsAppUrl = () => {
    const normalizedPhone = normalizePhone(customerPhone);
    if (!normalizedPhone) return null;

    const itemsList = items
      .map((item: any) => `- ${getItemName(item)} × ${item.quantity || 1}`)
      .join("\n");

    const message = `*${companyName.toUpperCase()}*
*Service & Order Receipt*

*Order No:* ${orderId}
*Date:* ${formattedDate}
*Time:* ${formattedTime}

*Customer Details:*
• Name: ${customerName}
${customerPhone ? `• Phone: ${customerPhone}` : ""}
${customerAddress ? `• Address: ${customerAddress}` : ""}

*Ordered Services / Items:*
${itemsList || "• Laundry Items"}

*Status:* ${order.status || "PENDING"}
${orderNotes ? `\n*Notes:* ${orderNotes}` : ""}

Thank you for choosing ${companyName}!`;

    return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
  };

  const whatsappUrl = getWhatsAppUrl();

  return (
    <>
      {/* Global CSS for Clean Receipt Printing */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #order-receipt-print-area,
          #order-receipt-print-area * {
            visibility: visible !important;
          }
          #order-receipt-print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 20px !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
          }
          .no-print {
            display: none !important;
          }
        }
      `}</style>

      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 overflow-y-auto no-print-backdrop">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#ebe7f2] overflow-hidden my-auto animate-in zoom-in-95 duration-150">
          
          {/* Top Bar Controls */}
          <div className="flex items-center justify-between border-b border-[#f1edff] bg-[#faf9fc] px-6 py-4 no-print">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <CheckCircle className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-gray-900">Order Receipt</h3>
                <p className="text-[10px] text-gray-500">Order successfully created</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-1.5 text-gray-400 hover:bg-gray-200 hover:text-gray-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Printable Receipt Card */}
          <div id="order-receipt-print-area" className="p-6 space-y-5 bg-white text-xs">
            {/* Receipt Header */}
            <div className="text-center space-y-1 pb-4 border-b border-dashed border-gray-300">
              <h2 className="text-base font-bold tracking-tight text-gray-900 uppercase">
                {companyName}
              </h2>
              <p className="text-[10px] font-bold text-[#5420d8] uppercase tracking-wider">
                Service & Booking Receipt
              </p>
              <div className="pt-2 flex items-center justify-center gap-3 text-[11px] font-mono text-gray-600">
                <span>No: <strong className="text-gray-900 font-bold">{orderId}</strong></span>
                <span>•</span>
                <span>{formattedDate} {formattedTime}</span>
              </div>
            </div>

            {/* Customer Information */}
            <div className="rounded-2xl bg-[#faf9fc] p-3.5 border border-[#ebe7f2] space-y-1.5">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider block">
                Customer Details
              </span>
              <p className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-[#5420d8]" />
                {customerName}
              </p>
              {customerPhone && (
                <p className="text-gray-600 flex items-center gap-1.5 text-[11px]">
                  <Phone className="h-3 w-3 text-gray-400" />
                  {customerPhone}
                </p>
              )}
              {customerAddress && (
                <p className="text-gray-600 flex items-center gap-1.5 text-[11px]">
                  <MapPin className="h-3 w-3 text-gray-400" />
                  {customerAddress}
                </p>
              )}
            </div>

            {/* Services / Items Grid (Strictly Non-Financial) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-gray-400 border-b pb-1">
                <span>Item Description</span>
                <span>Qty</span>
              </div>
              <div className="divide-y divide-gray-100">
                {items.length === 0 ? (
                  <div className="py-2 flex justify-between text-xs">
                    <span className="font-semibold text-gray-800">Laundry Service Item</span>
                    <span className="font-bold text-gray-900">1</span>
                  </div>
                ) : (
                  items.map((item: any, idx: number) => (
                    <div key={idx} className="py-2 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-gray-800">{getItemName(item)}</p>
                        <span className="text-[10px] text-gray-400">{getItemCategory(item)}</span>
                      </div>
                      <span className="font-bold text-gray-900 text-xs px-2 py-1 bg-gray-100 rounded-lg">
                        × {item.quantity || 1}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Notes Section */}
            {orderNotes && (
              <div className="rounded-xl bg-amber-50/60 p-3 border border-amber-200/60 space-y-1">
                <span className="text-[9px] font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                  <FileText className="h-3 w-3" /> Instructions / Remarks
                </span>
                <p className="text-[11px] text-amber-900 italic">{orderNotes}</p>
              </div>
            )}

            {/* Footer Status */}
            <div className="pt-3 border-t border-dashed border-gray-300 text-center space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                Status: {order.status || "PENDING"}
              </div>
              <p className="text-[10px] text-gray-400 pt-1">
                Thank you for choosing {companyName}!
              </p>
            </div>
          </div>

          {/* Modal Action Footer Buttons (Hidden in Print) */}
          <div className="border-t border-[#f1edff] bg-[#faf9fc] p-4 flex flex-col sm:flex-row gap-2 no-print">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-gray-300 bg-white py-2.5 text-xs font-bold text-gray-800 hover:bg-gray-50 shadow-2xs transition"
            >
              <Printer className="h-4 w-4 text-gray-600" />
              Print Receipt
            </button>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-md transition no-underline"
              >
                <Share2 className="h-4 w-4" />
                Send to WhatsApp
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onError(
                    "Customer phone number is not available. Please update the customer's phone number."
                  )
                }
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600/70 hover:bg-emerald-600 py-2.5 text-xs font-bold text-white shadow-md transition"
              >
                <Share2 className="h-4 w-4" />
                Send to WhatsApp
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-100"
            >
              Close
            </button>
          </div>

        </div>
      </div>
    </>
  );
}
