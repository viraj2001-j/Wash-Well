"use client";

import { useState } from "react";
import InvoiceModal from "../rep/orders/admin-accept/invoice";
import { Printer, X, FileText, User, MapPin, Phone, Calendar, Route as RouteIcon } from "lucide-react";

interface InvoiceDrawerProps {
  invoice: any;
  company: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function InvoiceDrawer({ invoice, company, isOpen, onClose }: InvoiceDrawerProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (!isOpen || !invoice) return null;

  const order = invoice.order || {};
  const customer = invoice.customer || order.customer || {};
  const routeCustomer = customer.routeCustomers?.[0];
  const route = routeCustomer?.route;
  const primaryRep = route?.primaryRep;
  const backupRep = route?.backupRep;

  const subTotal = Number(invoice.subTotal || order.totalAmount || 0);
  const discountAmount = Number(invoice.discountAmount || 0);
  const drivingFee = Number(invoice.drivingFee || 0);
  const grandTotal = Number(invoice.grandTotal || subTotal - discountAmount + drivingFee);

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
        <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 text-white flex justify-between items-center shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md">
                  Tax Invoice
                </span>
                <span className="text-xs text-purple-200">•</span>
                <span className="text-xs font-mono text-purple-200">#{invoice.invoiceNumber}</span>
              </div>
              <h2 className="text-lg font-black mt-1">Invoice Details</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-6 flex-1">
            {/* Quick Action Button */}
            <div className="flex justify-end">
              <button
                onClick={() => setIsModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold text-xs shadow-xs transition"
              >
                <Printer className="h-4 w-4" />
                View & Print Tax Invoice
              </button>
            </div>

            {/* Invoice & Order Basic Info Card */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 text-xs">
              <h3 className="font-bold text-gray-900 uppercase text-[10px] tracking-wider text-purple-700">
                Invoice & Order Summary
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Invoice Number</span>
                  <span className="font-mono font-bold text-purple-600">{invoice.invoiceNumber}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Issued Date</span>
                  <span className="font-bold text-gray-800">
                    {invoice.issuedAt ? new Date(invoice.issuedAt).toLocaleDateString() : "—"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Order ID</span>
                  <span className="font-mono font-bold text-gray-800">
                    #{order.code || order.id?.slice(-6).toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Order Status</span>
                  <span className="inline-block mt-0.5 px-2 py-0.5 text-[9px] font-bold rounded-full uppercase bg-purple-100 text-purple-800 border border-purple-200">
                    {order.status || "ACCEPT"}
                  </span>
                </div>
                {invoice.totalWeightKg ? (
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase font-bold">Clothes Weight</span>
                    <span className="font-bold text-gray-900">{invoice.totalWeightKg} kg</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Customer Details Card */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold text-gray-900 uppercase text-[10px] tracking-wider text-purple-700">
                Customer Information
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-purple-600 shrink-0" />
                  <div>
                    <p className="font-bold text-gray-900">{customer.name || "Customer"}</p>
                    <p className="text-[10px] text-gray-400">Code: {customer.code || "—"}</p>
                  </div>
                </div>
                {customer.phone && (
                  <div className="flex items-center gap-2 text-gray-600">
                    <Phone className="h-4 w-4 text-purple-600 shrink-0" />
                    <a href={`tel:${customer.phone}`} className="font-medium hover:underline">
                      {customer.phone}
                    </a>
                  </div>
                )}
                {(customer.address || customer.city) && (
                  <div className="flex items-start gap-2 text-gray-600">
                    <MapPin className="h-4 w-4 text-purple-600 shrink-0 mt-0.5" />
                    <span>{[customer.address, customer.city].filter(Boolean).join(", ")}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Route & Assigned Drivers Card */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold text-gray-900 uppercase text-[10px] tracking-wider text-purple-700">
                Route & Assigned Drivers
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Assigned Beat Route</span>
                  <span className="font-bold text-gray-900">{route?.name || route?.code || "Unassigned"}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold font-mono">Route Code</span>
                  <span className="font-mono font-bold text-purple-600">{route?.code || "—"}</span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Primary Driver</span>
                  <span className="font-bold text-gray-800">
                    {primaryRep?.name || primaryRep?.email || "None Assigned"}
                  </span>
                </div>
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">Backup Driver</span>
                  <span className="font-bold text-gray-800">
                    {backupRep?.name || backupRep?.email || "None Assigned"}
                  </span>
                </div>
              </div>
            </div>

            {/* Order Items Breakdown Table */}
            <div className="space-y-3">
              <h3 className="font-bold text-gray-900 uppercase text-[10px] tracking-wider text-purple-700">
                Itemized Order Breakdown
              </h3>
              <div className="border border-gray-100 rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Item / Process</th>
                      <th className="py-2.5 px-4 text-center">Qty</th>
                      <th className="py-2.5 px-4 text-right">Unit Price</th>
                      <th className="py-2.5 px-4 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {(order.items || []).map((item: any) => {
                      const itemName =
                        item.process?.processName ||
                        item.service?.serviceName ||
                        "Laundry Service";
                      return (
                        <tr key={item.id}>
                          <td className="py-3 px-4 font-bold text-gray-800">{itemName}</td>
                          <td className="py-3 px-4 text-center font-semibold">{item.quantity}</td>
                          <td className="py-3 px-4 text-right font-medium">
                            Rs. {Number(item.unitPrice || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-gray-900">
                            Rs. {Number(item.subTotal || 0).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Summary */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-2 text-xs">
              <div className="flex justify-between items-center text-gray-600">
                <span>Subtotal Amount</span>
                <span className="font-bold text-gray-900">Rs. {subTotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between items-center text-emerald-700 font-semibold">
                  <span>Discount Applied</span>
                  <span>- Rs. {discountAmount.toFixed(2)}</span>
                </div>
              )}
              {drivingFee > 0 && (
                <div className="flex justify-between items-center text-gray-600 font-semibold">
                  <span>Driving / Delivery Fee</span>
                  <span>+ Rs. {drivingFee.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-200 font-black text-sm text-gray-900">
                <span>Grand Total Amount</span>
                <span className="text-purple-600">Rs. {grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Modal for Print */}
      <InvoiceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        invoice={invoice}
        order={order}
        company={company}
      />
    </>
  );
}
