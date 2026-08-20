export interface OrderFinancialSummary {
  subTotal: number;
  discountAmount: number;
  drivingFee: number;
  taxAmount: number;
  grandTotal: number;
  totalPaid: number;
  balanceDue: number;
  paymentStatus: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERPAID";
}

export function calculateOrderTotals(params: {
  items: Array<{ quantity: number; unitPrice: number; subTotal?: number }>;
  totalWeightKg?: number;
  pricePerKg?: number;
  discountAmount?: number;
  drivingFee?: number;
  taxRate?: number;
  payments?: Array<{ amount: number | string; paymentStatus?: string }>;
}): OrderFinancialSummary {
  const {
    items = [],
    totalWeightKg = 0,
    pricePerKg = 0,
    discountAmount = 0,
    drivingFee = 0,
    taxRate = 0,
    payments = [],
  } = params;

  // 1. Calculate items subtotal
  const itemsSubTotal = items.reduce((sum, item) => {
    const itemSub = item.subTotal ?? (item.quantity || 0) * (item.unitPrice || 0);
    return sum + Number(itemSub || 0);
  }, 0);

  // 2. Add KiloPrice calculation if weight is provided
  let weightSubTotal = 0;
  if (totalWeightKg && totalWeightKg > 0 && pricePerKg && pricePerKg > 0) {
    weightSubTotal = totalWeightKg * pricePerKg;
  }

  const subTotal = itemsSubTotal + weightSubTotal;
  const discount = Math.max(0, Number(discountAmount || 0));
  const delivery = Math.max(0, Number(drivingFee || 0));

  const taxableAmount = Math.max(0, subTotal - discount);
  const taxAmount = (taxableAmount * Number(taxRate || 0)) / 100;

  const grandTotal = Math.max(0, taxableAmount + delivery + taxAmount);

  // 3. Compute payment balance
  const totalPaid = payments.reduce((sum, p) => {
    if (!p.paymentStatus || p.paymentStatus === "PAID") {
      return sum + Number(p.amount || 0);
    }
    return sum;
  }, 0);

  const balanceDue = Math.max(0, grandTotal - totalPaid);

  let paymentStatus: "UNPAID" | "PARTIALLY_PAID" | "PAID" | "OVERPAID" = "UNPAID";
  if (totalPaid === 0) {
    paymentStatus = "UNPAID";
  } else if (totalPaid > 0 && totalPaid < grandTotal) {
    paymentStatus = "PARTIALLY_PAID";
  } else if (totalPaid >= grandTotal && grandTotal > 0) {
    paymentStatus = "PAID";
  } else if (totalPaid > grandTotal) {
    paymentStatus = "OVERPAID";
  }

  return {
    subTotal: Math.round(subTotal * 100) / 100,
    discountAmount: Math.round(discount * 100) / 100,
    drivingFee: Math.round(delivery * 100) / 100,
    taxAmount: Math.round(taxAmount * 100) / 100,
    grandTotal: Math.round(grandTotal * 100) / 100,
    totalPaid: Math.round(totalPaid * 100) / 100,
    balanceDue: Math.round(balanceDue * 100) / 100,
    paymentStatus,
  };
}
