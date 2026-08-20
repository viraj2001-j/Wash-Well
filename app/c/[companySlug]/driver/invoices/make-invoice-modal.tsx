"use client";

import { useState, useEffect, useCallback } from "react";
import {
  X,
  Printer,
  Plus,
  Trash2,
  Save,
  Loader2,
  FileText,
  User,
  Phone,
  MapPin,
  DollarSign,
  Package,
} from "lucide-react";
import InvoiceModal from "../../rep/orders/admin-accept/invoice";

interface MakeInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: any;
  companySlug: string;
  onSuccess: () => void;
}

export default function MakeInvoiceModal({
  isOpen,
  onClose,
  invoice,
  companySlug,
  onSuccess,
}: MakeInvoiceModalProps) {
  const [dbServices, setDbServices] = useState<any[]>([]);
  const [dbProcesses, setDbProcesses] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  // Invoice & Order Form State
  const [items, setItems] = useState<Array<{
    id?: string;
    serviceId?: number | null;
    processId?: number | null;
    quantity: number;
    unitPrice: number;
  }>>([]);

  const [totalWeightKg, setTotalWeightKg] = useState<number>(0);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [drivingFee, setDrivingFee] = useState<number>(0);
  const [notes, setNotes] = useState<string>("");

  // Payment Form State
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [amountPaid, setAmountPaid] = useState<number>(0);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPrintModal, setShowPrintModal] = useState(false);

  // 1. Fetch Services & Processes from Database Tables
  const fetchDbMetadata = useCallback(async () => {
    setLoadingData(true);
    try {
      const [servicesRes, processesRes] = await Promise.all([
        fetch(`/api/company/${companySlug}/laundry-details/services`),
        fetch(`/api/company/${companySlug}/laundry-details/processes`),
      ]);

      const [servicesData, processesData] = await Promise.all([
        servicesRes.json(),
        processesRes.json(),
      ]);

      setDbServices(servicesData.services || servicesData || []);
      setDbProcesses(processesData.processes || processesData || []);
    } catch (err) {
      console.error("Failed to load db services/processes:", err);
    } finally {
      setLoadingData(false);
    }
  }, [companySlug]);

  useEffect(() => {
    if (isOpen) {
      fetchDbMetadata();
    }
  }, [isOpen, fetchDbMetadata]);

  // 2. Pre-fill Invoice details
  useEffect(() => {
    if (invoice) {
      const order = invoice.order || {};
      const existingItems = order.items || [];
      if (existingItems.length > 0) {
        setItems(
          existingItems.map((it: any) => ({
            id: it.id,
            serviceId: it.serviceId || null,
            processId: it.processId || null,
            quantity: it.quantity || 1,
            unitPrice: Number(it.unitPrice || 0),
          }))
        );
      } else {
        setItems([
          {
            serviceId: null,
            processId: null,
            quantity: 1,
            unitPrice: Number(order.totalAmount || 0),
          },
        ]);
      }

      setTotalWeightKg(Number(invoice.totalWeightKg || 0));
      setDiscountAmount(Number(invoice.discountAmount || 0));
      setDrivingFee(Number(invoice.drivingFee || 0));
      setNotes(invoice.notes || order.notes || "");
    }
  }, [invoice]);

  if (!isOpen || !invoice) return null;

  const customer = invoice.customer || invoice.order?.customer || {};
  const order = invoice.order || {};

  // Financial Calculations
  const subTotal = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const grandTotal = Math.max(0, subTotal - Number(discountAmount) + Number(drivingFee));

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      { serviceId: null, processId: null, quantity: 1, unitPrice: 0 },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems((prev) => {
      const updated = [...prev];
      const target = { ...updated[index], [field]: value };

      // Auto-fill price if service/process selected
      if (field === "serviceId" && value) {
        const selectedSrv = dbServices.find((s) => String(s.id) === String(value));
        if (selectedSrv && selectedSrv.suggestedPrice) {
          const parsedPrice = parseFloat(String(selectedSrv.suggestedPrice).replace(/[^0-9.]/g, ""));
          if (!isNaN(parsedPrice)) target.unitPrice = parsedPrice;
        }
        target.processId = null;
      } else if (field === "processId" && value) {
        const selectedProc = dbProcesses.find((p) => String(p.id) === String(value));
        if (selectedProc && selectedProc.suggestedPrice) {
          target.unitPrice = Number(selectedProc.suggestedPrice || 0);
        }
        target.serviceId = null;
      }

      updated[index] = target;
      return updated;
    });
  };

  const handleSaveInvoice = async (triggerPrint = false) => {
    setSaving(true);
    setErrorMsg("");

    try {
      const res = await fetch(`/api/company/${companySlug}/driver/invoices`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          invoiceId: invoice.id,
          action: "MAKE_INVOICE",
          items: items.map((it) => ({
            serviceId: it.serviceId ? Number(it.serviceId) : null,
            processId: it.processId ? Number(it.processId) : null,
            quantity: Number(it.quantity) || 1,
            unitPrice: Number(it.unitPrice) || 0,
          })),
          totalWeightKg: Number(totalWeightKg) || 0,
          discountAmount: Number(discountAmount) || 0,
          drivingFee: Number(drivingFee) || 0,
          notes: notes.trim(),
          paymentMethod,
          amountPaid: Number(amountPaid) || 0,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to save invoice.");
      }

      onSuccess();

      if (triggerPrint) {
        setShowPrintModal(true);
      } else {
        onClose();
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving invoice.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#5420d8] via-purple-700 to-indigo-800 p-5 text-white flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-white/20 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                  Tax Invoice Creator
                </span>
                <span className="text-purple-200 text-xs font-mono">
                  #{invoice.invoiceNumber}
                </span>
              </div>
              <h2 className="text-lg font-black mt-1">Make & Print Customer Invoice</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
            {errorMsg && (
              <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {errorMsg}
              </div>
            )}

            {/* Customer Summary Card */}
            <div className="bg-purple-50/60 p-4 rounded-2xl border border-purple-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase text-purple-600 block">Customer</span>
                <p className="font-bold text-gray-900 text-sm flex items-center gap-1.5 mt-0.5">
                  <User className="h-4 w-4 text-purple-600" />
                  {customer.name} ({customer.code})
                </p>
                <div className="flex items-center gap-3 text-gray-500 mt-1 text-[11px]">
                  {customer.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3 text-purple-500" /> {customer.phone}
                    </span>
                  )}
                  {(customer.city || customer.address) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-purple-500" /> {customer.city || customer.address}
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold uppercase text-gray-400 block">Order Code</span>
                <span className="font-mono font-bold text-purple-700 text-sm">
                  #{order.code || order.id?.slice(-6).toUpperCase()}
                </span>
              </div>
            </div>

            {/* Services & Processes Table (From DB Tables) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold uppercase text-[10px] tracking-wider text-purple-700 flex items-center gap-1.5">
                  <Package className="h-3.5 w-3.5 text-purple-600" />
                  Select Services & Processes (Database Tables)
                </h3>

                <button
                  type="button"
                  onClick={handleAddItem}
                  className="flex items-center gap-1 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Line Item
                </button>
              </div>

              {loadingData ? (
                <div className="p-6 text-center text-xs text-gray-500">
                  <Loader2 className="h-5 w-5 animate-spin mx-auto mb-2 text-purple-600" />
                  Loading database services & processes...
                </div>
              ) : (
                <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-gray-50 border-b border-gray-200 text-[10px] font-bold uppercase text-gray-500">
                      <tr>
                        <th className="px-3.5 py-3">Select Service / Process</th>
                        <th className="px-3.5 py-3 text-center w-24">Qty</th>
                        <th className="px-3.5 py-3 text-right w-28">Unit Price</th>
                        <th className="px-3.5 py-3 text-right w-28">Subtotal</th>
                        <th className="px-3.5 py-3 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {items.map((item, idx) => {
                        const lineSub = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);

                        return (
                          <tr key={idx} className="hover:bg-gray-50/50">
                            <td className="px-3.5 py-2.5 space-y-1">
                              <select
                                value={item.serviceId ? `service_${item.serviceId}` : item.processId ? `process_${item.processId}` : ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  if (val.startsWith("service_")) {
                                    handleItemChange(idx, "serviceId", val.replace("service_", ""));
                                  } else if (val.startsWith("process_")) {
                                    handleItemChange(idx, "processId", val.replace("process_", ""));
                                  } else {
                                    handleItemChange(idx, "serviceId", null);
                                    handleItemChange(idx, "processId", null);
                                  }
                                }}
                                className="w-full px-2.5 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-800 focus:outline-none focus:border-purple-600 transition"
                              >
                                <option value="">[ Select DB Service or Process ]</option>
                                <optgroup label="Services Table">
                                  {dbServices.map((s) => (
                                    <option key={`srv_${s.id}`} value={`service_${s.id}`}>
                                      Service: {s.serviceName} ({s.garmentType}) — RS {s.suggestedPrice}
                                    </option>
                                  ))}
                                </optgroup>
                                <optgroup label="Processes Table">
                                  {dbProcesses.map((p) => (
                                    <option key={`proc_${p.id}`} value={`process_${p.id}`}>
                                      Process: {p.processName} ({p.category}) — RS {p.suggestedPrice}
                                    </option>
                                  ))}
                                </optgroup>
                              </select>
                            </td>

                            <td className="px-3.5 py-2.5">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => handleItemChange(idx, "quantity", parseInt(e.target.value) || 1)}
                                className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-center text-xs font-bold text-gray-800 focus:outline-none focus:border-purple-600"
                              />
                            </td>

                            <td className="px-3.5 py-2.5">
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={item.unitPrice}
                                onChange={(e) => handleItemChange(idx, "unitPrice", parseFloat(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-right text-xs font-mono font-bold text-gray-800 focus:outline-none focus:border-purple-600"
                              />
                            </td>

                            <td className="px-3.5 py-2.5 text-right font-mono font-bold text-purple-700">
                              RS {lineSub.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </td>

                            <td className="px-3 py-2.5 text-center">
                              {items.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(idx)}
                                  className="p-1 text-gray-400 hover:text-red-600 transition"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Financial Adjustments Card */}
            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Clothes Weight (Kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={totalWeightKg}
                  onChange={(e) => setTotalWeightKg(parseFloat(e.target.value) || 0)}
                  placeholder="0.0"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Discount Amount (RS)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-emerald-600 focus:outline-none focus:border-purple-600"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Delivery / Driving Fee (RS)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={drivingFee}
                  onChange={(e) => setDrivingFee(parseFloat(e.target.value) || 0)}
                  placeholder="0.00"
                  className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800 focus:outline-none focus:border-purple-600"
                />
              </div>
            </div>

            {/* Total & Payment Input */}
            <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600">
                  Recalculated Grand Total
                </span>
                <p className="text-xl font-black text-purple-900 font-mono">
                  RS {grandTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-0.5">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-800"
                  >
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CARD">Card</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase text-gray-500 mb-0.5">
                    Collect Payment (RS)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={amountPaid}
                    onChange={(e) => setAmountPaid(parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-28 px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-mono font-bold text-emerald-600"
                  />
                </div>
              </div>
            </div>

            {/* Invoice Notes */}
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                Invoice / Customer Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional instructions or notes for the customer..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-800 focus:outline-none focus:border-purple-600"
              />
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => handleSaveInvoice(false)}
                disabled={saving}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Invoice
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSaveInvoice(true)}
                disabled={saving}
                className="w-full sm:w-auto px-5 py-2 rounded-xl bg-[#5420d8] hover:bg-[#4318b5] text-white text-xs font-bold shadow-md transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                <Printer className="h-4 w-4" />
                Save & Print / Export PDF
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Print PDF Modal */}
      {showPrintModal && (
        <InvoiceModal
          invoice={{
            ...invoice,
            totalWeightKg,
            discountAmount,
            drivingFee,
            grandTotal,
            subTotal,
            notes,
          }}
          company={invoice.company || { name: companySlug }}
          isOpen={showPrintModal}
          onClose={() => {
            setShowPrintModal(false);
            onClose();
          }}
        />
      )}
    </>
  );
}
