"use client";

interface InvoiceModalProps {
  invoice: any;
  order?: any;
  company: any;
  isOpen: boolean;
  onClose: () => void;
}

export default function InvoiceModal({ invoice, order, company, isOpen, onClose }: InvoiceModalProps) {
  if (!isOpen || !invoice) return null;

  const targetOrder = order || invoice.order || {};
  const items = targetOrder.items || invoice.items || [];
  const customer = targetOrder.customer || invoice.customer || {};

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Toolbar (Hidden when printing) */}
        <div className="p-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center print:hidden">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Invoice Preview</span>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 bg-[#5420d8] hover:bg-[#4216b5] text-white text-xs font-bold rounded-xl shadow transition"
            >
              Print / Save PDF
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs font-semibold rounded-xl transition"
            >
              Close
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-8 space-y-6 overflow-y-auto print:p-0 print:m-4 text-gray-800 text-xs">
          
          {/* Header Section */}
          <div className="flex justify-between items-start border-b border-gray-100 pb-6">
            <div>
              <h1 className="text-2xl font-black text-[#5420d8]">{company?.name || "Laundry Service"}</h1>
              <p className="text-xs text-gray-500 mt-1">{company?.address}, {company?.city}</p>
              <p className="text-xs text-gray-500">Phone: {company?.phone || "N/A"}</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-purple-100 text-[#5420d8] font-bold text-xs rounded-full uppercase tracking-wider mb-2">
                Tax Invoice
              </span>
              <p className="text-sm font-bold text-gray-900">{invoice.invoiceNumber || invoice.id}</p>
              <p className="text-xs text-gray-500">
                Date: {invoice.issuedAt ? new Date(invoice.issuedAt).toLocaleDateString() : new Date().toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Bill To & Order Summary Info */}
          <div className="grid grid-cols-2 gap-6 bg-gray-50/70 p-4 rounded-xl text-xs">
            <div>
              <p className="font-bold text-gray-400 uppercase mb-1">Billed To:</p>
              <p className="font-bold text-gray-900 text-sm">{customer?.name || "Customer"}</p>
              <p className="text-gray-600">Code: {customer?.code || "—"}</p>
              <p className="text-gray-600">Phone: {customer?.phone || "N/A"}</p>
              <p className="text-gray-600">City: {customer?.city || "N/A"}</p>
            </div>
            <div>
              <p className="font-bold text-gray-400 uppercase mb-1">Order Details:</p>
              <p className="text-gray-600">
                Order ID: <span className="font-semibold font-mono">#{targetOrder?.code || targetOrder?.id?.slice(-6)?.toUpperCase() || "—"}</span>
              </p>
              <p className="text-gray-600">
                Total Clothes Weight: <span className="font-semibold text-[#5420d8]">{invoice.totalWeightKg || 0} Kg</span>
              </p>
              <p className="text-gray-600">
                Status: <span className="font-semibold text-amber-600">{targetOrder?.status || "COMPLETED"}</span>
              </p>
            </div>
          </div>

          {/* Itemized Table Breakdown */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-200 text-gray-400 uppercase">
                <th className="py-2 font-bold">Process / Service</th>
                <th className="py-2 font-bold text-center">Qty</th>
                <th className="py-2 font-bold text-right">Unit Price</th>
                <th className="py-2 font-bold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-3 text-center text-gray-400 italic">
                    Standard Laundry Service
                  </td>
                </tr>
              ) : (
                items.map((item: any, idx: number) => (
                  <tr key={item.id || idx}>
                    <td className="py-3 font-medium text-gray-900">
                      {item.process?.processName || item.service?.serviceName || item.service?.name || "Laundry Item"}
                    </td>
                    <td className="py-3 text-center">{item.quantity || 1}</td>
                    <td className="py-3 text-right">Rs. {Number(item.unitPrice || 0).toFixed(2)}</td>
                    <td className="py-3 text-right font-bold text-gray-900">
                      Rs. {Number(item.subTotal || (item.unitPrice || 0) * (item.quantity || 1)).toFixed(2)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Totals & Calculations Section */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Items Subtotal:</span>
                <span>Rs. {Number(invoice.subTotal || 0).toFixed(2)}</span>
              </div>
              {Number(invoice.discountAmount) > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Discount:</span>
                  <span>- Rs. {Number(invoice.discountAmount).toFixed(2)}</span>
                </div>
              )}
              {Number(invoice.drivingFee) > 0 && (
                <div className="flex justify-between text-blue-600 font-medium">
                  <span>Driving / Delivery Fee:</span>
                  <span>+ Rs. {Number(invoice.drivingFee).toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-2 border-t border-gray-300 font-black text-sm text-gray-900">
                <span>Grand Total:</span>
                <span className="text-[#5420d8] text-base">Rs. {Number(invoice.grandTotal || invoice.subTotal || 0).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Notes */}
          {invoice.notes && (
            <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100 text-[11px] text-amber-800">
              <span className="font-bold">Notes:</span> {invoice.notes}
            </div>
          )}

          <div className="text-center pt-8 border-t border-gray-100 text-[10px] text-gray-400">
            Thank you for doing business with us! Computer-generated invoice.
          </div>

        </div>
      </div>
    </div>
  );
}
