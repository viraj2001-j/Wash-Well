"use client";

import { useState } from "react";
import {
  X,
  CheckCircle2,
  DollarSign,
  User,
  Phone,
  MapPin,
  FileText,
  Loader2,
  CreditCard,
} from "lucide-react";

interface CollectOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: any;
  companySlug: string;
  onSuccess: () => void;
}

export default function CollectOrderModal({
  isOpen,
  onClose,
  invoice,
  companySlug,
  onSuccess,
}: CollectOrderModalProps) {
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [collectAmount, setCollectAmount] = useState<string>("");
  const [collectionNotes, setCollectionNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  if (!isOpen || !invoice) return null;

  const order = invoice.order || {};
  const customer = invoice.customer || order.customer || {};
  const routeCustomer = customer.routeCustomers?.[0];
  const route = routeCustomer?.route;
  const items = order.items || [];

  const grandTotal = Number(invoice.grandTotal || order.totalAmount || 0);
  const existingPayments = order.receivedPayments || invoice.receivedPayments || [];
  const paidAmount = existingPayments.reduce(
    (sum: number, p: any) => sum + Number(p.amount || 0),
    0
  );
  const remainingBalance = Math.max(0, grandTotal - paidAmount);

  const defaultCollectAmount = collectAmount !== "" ? collectAmount : String(remainingBalance);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg("");

    try {
      const amountToRecord = parseFloat(defaultCollectAmount) || 0;

      if (amountToRecord < 0) {
        setErrorMsg("Payment amount cannot be negative.");
        setSaving(false);
        return;
      }

      if (amountToRecord > remainingBalance + 0.01) {
        setErrorMsg(
          `Payment amount (Rs. ${amountToRecord.toFixed(
            2
          )}) cannot exceed pending balance (Rs. ${remainingBalance.toFixed(2)}).`
        );
        setSaving(false);
        return;
      }

      const res = await fetch(`/api/company/${companySlug}/driver/invoices`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: invoice.id,
          action: "COLLECT",
          paymentMethod,
          amountPaid: amountToRecord,
          notes: collectionNotes.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save order collection.");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save collection. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5420d8] via-purple-700 to-indigo-800 p-5 text-white flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                Order Collection
              </span>
              <span className="text-purple-200 text-xs font-mono">
                #{invoice.invoiceNumber}
              </span>
            </div>
            <h2 className="text-lg font-black mt-1">Confirm Collection & Payment</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Customer & Route Banner */}
          <div className="bg-purple-50/60 p-3.5 rounded-2xl border border-purple-100 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-gray-900 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-purple-600" />
                {customer.name}
              </span>
              {route && (
                <span className="bg-purple-100 text-purple-800 text-[10px] font-bold px-2 py-0.5 rounded-md">
                  {route.code} — {route.name}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-[11px] text-gray-600">
              {customer.phone && (
                <span className="flex items-center gap-1">
                  <Phone className="h-3 w-3 text-purple-500" />
                  {customer.phone}
                </span>
              )}
              {(customer.city || customer.address) && (
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-purple-500" />
                  {customer.city || customer.address}
                </span>
              )}
            </div>
          </div>

          {/* Services & Items Table */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">
              Order Services & Items
            </label>
            <div className="border border-gray-100 rounded-2xl overflow-hidden bg-gray-50/50">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-100/70 text-[10px] font-bold uppercase text-gray-500 border-b border-gray-200/50">
                  <tr>
                    <th className="px-3 py-2">Service / Process</th>
                    <th className="px-3 py-2 text-center">Qty / Weight</th>
                    <th className="px-3 py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-[11px]">
                  {items.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-3 py-3 text-center text-gray-400 italic">
                        Standard Laundry Order Service
                      </td>
                    </tr>
                  ) : (
                    items.map((item: any, idx: number) => (
                      <tr key={item.id || idx}>
                        <td className="px-3 py-2 font-medium text-gray-800">
                          {item.service?.name || item.process?.name || "Laundry Processing"}
                        </td>
                        <td className="px-3 py-2 text-center font-bold text-gray-700">
                          {item.quantity || 1}
                        </td>
                        <td className="px-3 py-2 text-right font-mono font-bold text-gray-900">
                          RS {Number(item.subTotal || item.unitPrice * (item.quantity || 1) || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Payment & Amounts Card */}
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 space-y-3">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Grand Total</span>
                <span className="font-bold text-xs text-gray-900">
                  RS {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Already Paid</span>
                <span className="font-bold text-xs text-emerald-600">
                  RS {paidAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-2xs">
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Balance Due</span>
                <span className="font-bold text-xs text-purple-700">
                  RS {remainingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Collecting Now & Method */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-purple-600 transition"
                >
                  <option value="CASH">Cash</option>
                  <option value="CARD">Card / POS</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="ONLINE">Online Payment</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Amount Collecting Now (RS)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={defaultCollectAmount}
                  onChange={(e) => setCollectAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold font-mono text-purple-700 focus:outline-none focus:border-purple-600 transition"
                />
              </div>
            </div>

            {/* Collection Notes */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Collection Notes / Driver Remarks (Optional)
              </label>
              <textarea
                rows={2}
                value={collectionNotes}
                onChange={(e) => setCollectionNotes(e.target.value)}
                placeholder="e.g. Order collected from shop front counter..."
                className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-purple-600 transition resize-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#5420d8] hover:bg-[#4318b5] text-white text-xs font-bold shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving Collection...
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Save Collection
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
