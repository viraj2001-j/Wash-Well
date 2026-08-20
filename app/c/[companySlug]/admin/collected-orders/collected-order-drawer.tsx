"use client";

import { useState } from "react";
import {
  X,
  Printer,
  User,
  Phone,
  MapPin,
  Route as RouteIcon,
  CheckCircle2,
  Calendar,
  Truck,
  DollarSign,
} from "lucide-react";
import InvoiceModal from "../../rep/orders/admin-accept/invoice";

interface CollectedOrderDrawerProps {
  item: any;
  companySlug: string;
  companyName: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function CollectedOrderDrawer({
  item,
  companySlug,
  companyName,
  isOpen,
  onClose,
}: CollectedOrderDrawerProps) {
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  if (!isOpen || !item) return null;

  const order = item.order || {};
  const customer = item.customer || order.customer || {};
  const routeCustomer = customer.routeCustomers?.[0];
  const route = routeCustomer?.route;
  const items = order.items || [];

  const subTotal = Number(item.subTotal || order.totalAmount || 0);
  const discountAmount = Number(item.discountAmount || 0);
  const drivingFee = Number(item.drivingFee || 0);
  const grandTotal = Number(item.grandTotal || subTotal - discountAmount + drivingFee);

  const payments = order.receivedPayments || item.receivedPayments || [];
  const paidAmount = payments.reduce(
    (sum: number, p: any) => sum + Number(p.amount || 0),
    0
  );
  const balance = Math.max(0, grandTotal - paidAmount);

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end">
        <div className="w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto animate-in slide-in-from-right duration-200">
          {/* Drawer Header */}
          <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-800 via-teal-800 to-indigo-900 text-white flex justify-between items-center shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-md">
                  Collected Order
                </span>
                <span className="text-xs text-emerald-200">•</span>
                <span className="text-xs font-mono text-emerald-200">
                  #{item.invoiceNumber}
                </span>
              </div>
              <h2 className="text-lg font-black mt-1">Collection Details</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 sm:p-6 space-y-6 flex-1">
            {/* Print Action Bar */}
            <div className="flex justify-between items-center bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100">
              <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Successfully Collected by Driver
              </span>

              <button
                onClick={() => setIsPrintModalOpen(true)}
                className="flex items-center gap-2 px-3.5 py-1.5 bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-800 rounded-xl font-bold text-xs shadow-2xs transition"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </button>
            </div>

            {/* Collection Event Card */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-emerald-700">
                Driver Collection Event
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Collected By Driver
                  </span>
                  <span className="font-bold text-gray-900 flex items-center gap-1 mt-0.5">
                    <Truck className="h-3.5 w-3.5 text-purple-600" />
                    {item.collectedByDriver?.name || item.collectedByDriver?.email || "Driver"}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Collection Date & Time
                  </span>
                  <span className="font-bold text-gray-800 mt-0.5 block">
                    {new Date(item.collectedAt).toLocaleString()}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Payment Method
                  </span>
                  <span className="font-bold text-gray-800 uppercase">
                    {item.paymentMethod || "CASH"}
                  </span>
                </div>

                <div>
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Amount Collected
                  </span>
                  <span className="font-mono font-bold text-emerald-600">
                    RS {Number(item.amountPaidAtCollection || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {item.collectionNotes && (
                <div className="pt-1 border-t border-gray-200/60">
                  <span className="text-gray-400 block text-[10px] uppercase font-bold">
                    Driver Remarks / Notes
                  </span>
                  <p className="text-gray-700 italic mt-0.5">{item.collectionNotes}</p>
                </div>
              )}
            </div>

            {/* Customer Card */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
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
                    <p>
                      {customer.address}
                      {customer.city ? `, ${customer.city}` : ""}
                    </p>
                  </div>
                )}

                {route && (
                  <div className="flex items-center gap-2 text-gray-600 pt-1">
                    <RouteIcon className="h-4 w-4 text-purple-600 shrink-0" />
                    <span className="font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100 text-[10px]">
                      {route.code} — {route.name}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Services & Items Table */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Services & Items
              </h3>

              <div className="border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-500">
                      <th className="px-3 py-2">Service / Process</th>
                      <th className="px-3 py-2 text-center">Qty / Weight</th>
                      <th className="px-3 py-2 text-right">Unit Price</th>
                      <th className="px-3 py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {items.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-3 py-3 text-center text-gray-400 italic">
                          Standard Laundry Order
                        </td>
                      </tr>
                    ) : (
                      items.map((srv: any, idx: number) => {
                        const qty = srv.quantity || 1;
                        const price = Number(srv.unitPrice || 0);
                        const itemSub = Number(srv.subTotal || price * qty);

                        return (
                          <tr key={srv.id || idx}>
                            <td className="px-3 py-2.5 font-medium text-gray-800">
                              {srv.service?.name || srv.process?.name || "Laundry Service"}
                            </td>
                            <td className="px-3 py-2.5 text-center font-bold text-gray-700">
                              {qty}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono text-gray-600">
                              RS {price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                            <td className="px-3 py-2.5 text-right font-mono font-bold text-gray-900">
                              RS {itemSub.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Details */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3 text-xs">
              <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700">
                Payment & Invoice Totals
              </h3>

              <div className="space-y-1.5 border-b border-gray-200/80 pb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-mono font-medium">
                    RS {subTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-mono font-medium">
                      - RS {discountAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                {drivingFee > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery / Driving Fee</span>
                    <span className="font-mono font-medium">
                      + RS {drivingFee.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                )}

                <div className="flex justify-between text-sm font-black text-gray-900 pt-1">
                  <span>Grand Total</span>
                  <span className="font-mono text-emerald-700">
                    RS {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {isPrintModalOpen && (
        <InvoiceModal
          invoice={item}
          company={item.company || { name: companyName }}
          isOpen={isPrintModalOpen}
          onClose={() => setIsPrintModalOpen(false)}
        />
      )}
    </>
  );
}
