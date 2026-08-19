"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Search,
  ShoppingCart,
  Plus,
  Minus,
  Check,
  Loader2,
  Store,
} from "lucide-react";
import { ProcessItem, ServiceItem, CustomerItem, CartItem } from "./types";

type OrderCreateModalProps = {
  isOpen: boolean;
  onClose: () => void;
  customers: CustomerItem[];
  processes: ProcessItem[];
  services: ServiceItem[];
  onSubmitOrder: (
    customerId: string,
    items: CartItem[],
    notes: string
  ) => Promise<void>;
};

export function OrderCreateModal({
  isOpen,
  onClose,
  customers,
  processes,
  services,
  onSubmitOrder,
}: OrderCreateModalProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerItem | null>(
    customers[0] || null
  );
  const [activeTab, setActiveTab] = useState<"processes" | "services">("processes");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderNotes, setOrderNotes] = useState("");
  const [isReviewing, setIsReviewing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const filteredProcesses = useMemo(() => {
    return processes.filter(
      (p) =>
        p.processName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [processes, searchQuery]);

  const filteredServices = useMemo(() => {
    return services.filter(
      (s) =>
        s.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.garmentType.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [services, searchQuery]);

  const groupedProcesses = useMemo(() => {
    return filteredProcesses.reduce((acc: Record<string, ProcessItem[]>, item) => {
      acc[item.category] = acc[item.category] || [];
      acc[item.category].push(item);
      return acc;
    }, {});
  }, [filteredProcesses]);

  const groupedServices = useMemo(() => {
    return filteredServices.reduce((acc: Record<string, ServiceItem[]>, item) => {
      acc[item.serviceName] = acc[item.serviceName] || [];
      acc[item.serviceName].push(item);
      return acc;
    }, {});
  }, [filteredServices]);

  if (!isOpen) return null;

  const addToCart = (item: ProcessItem | ServiceItem, type: "process" | "service") => {
    const isProc = type === "process";
    const id = item.id;
    const name = isProc
      ? (item as ProcessItem).processName
      : `${(item as ServiceItem).serviceName} - ${(item as ServiceItem).garmentType}`;
    const subtitle = isProc ? (item as ProcessItem).category : (item as ServiceItem).includes;
    const price = isProc
      ? (item as ProcessItem).suggestedPrice
      : parseFloat((item as ServiceItem).suggestedPrice.replace(/[^0-9.]/g, "")) || 0;
    const uniqueKey = `${type}-${id}`;

    setCart((prev) => {
      const existing = prev.find((ci) => ci.uniqueKey === uniqueKey);
      if (existing) {
        return prev.map((ci) =>
          ci.uniqueKey === uniqueKey ? { ...ci, quantity: ci.quantity + 1 } : ci
        );
      }
      return [...prev, { uniqueKey, type, id, name, subtitle, price, quantity: 1 }];
    });
  };

  const updateQuantity = (uniqueKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((ci) => {
          if (ci.uniqueKey === uniqueKey) {
            const newQty = ci.quantity + delta;
            return newQty > 0 ? { ...ci, quantity: newQty } : null;
          }
          return ci;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const totalItemsCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const totalOrderValue = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  const handleSubmit = async () => {
    if (!selectedCustomer) {
      setError("Please select a target customer.");
      return;
    }
    if (cart.length === 0) {
      setError("Please add at least 1 item to place an order.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onSubmitOrder(selectedCustomer.id, cart, orderNotes);
      setCart([]);
      setOrderNotes("");
      setIsReviewing(false);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl bg-white rounded-3xl p-6 shadow-2xl border border-[#ebe7f2] flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="flex justify-between items-center border-b border-[#f1edff] pb-4 mb-4">
          <div>
            <h3 className="text-base font-bold text-gray-900">Create New Laundry Order</h3>
            <p className="text-xs text-gray-500">
              Select customer outlet, pick catalog items, and confirm booking details.
            </p>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 font-bold p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {/* Customer Selection */}
          <div className="bg-[#faf9fc] p-4 rounded-2xl border border-[#e2ddec] space-y-1.5">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500">
              Target Retail Customer *
            </label>
            <select
              value={selectedCustomer?.id || ""}
              onChange={(e) => {
                const found = customers.find((c) => c.id === e.target.value);
                setSelectedCustomer(found || null);
              }}
              className="w-full rounded-xl border border-[#e2ddec] bg-white p-3 text-xs font-bold text-gray-900 focus:border-[#5420d8] focus:outline-none"
            >
              {customers.length === 0 ? (
                <option value="">No active customers found</option>
              ) : (
                customers.map((cust) => (
                  <option key={cust.id} value={cust.id}>
                    {cust.code} — {cust.name} {cust.city ? `(${cust.city})` : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Catalog Switcher */}
          <div className="bg-[#f1edff] p-1 rounded-xl flex border border-[#e2ddec]">
            <button
              type="button"
              onClick={() => setActiveTab("processes")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "processes"
                  ? "bg-[#5420d8] text-white shadow-xs"
                  : "text-[#5420d8] hover:bg-white/50"
              }`}
            >
              Process Catalog ({processes.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("services")}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                activeTab === "services"
                  ? "bg-[#5420d8] text-white shadow-xs"
                  : "text-[#5420d8] hover:bg-white/50"
              }`}
            >
              Service Packages ({services.length})
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder={`Search ${activeTab === "processes" ? "processes..." : "services..."}`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-[#faf9fc] border border-[#e2ddec] rounded-xl text-xs font-medium focus:outline-none focus:border-[#5420d8]"
            />
          </div>

          {/* Catalog Items */}
          <div className="space-y-3 max-h-60 overflow-y-auto">
            {activeTab === "processes" ? (
              Object.keys(groupedProcesses).length === 0 ? (
                <p className="text-center py-6 text-xs text-gray-400 italic">No matching processes found.</p>
              ) : (
                Object.entries(groupedProcesses).map(([category, items]) => (
                  <div key={category} className="rounded-2xl border border-[#ebe7f2] overflow-hidden bg-white">
                    <div className="bg-[#5420d8] text-white px-3 py-2 font-bold text-xs flex justify-between items-center">
                      <span>{category}</span>
                      <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                        {items.length} items
                      </span>
                    </div>
                    <div className="divide-y divide-[#f1edff]">
                      {items.map((item) => (
                        <div key={item.id} className="p-3 flex items-center justify-between hover:bg-[#faf9fc]">
                          <div>
                            <h4 className="font-bold text-gray-800 text-xs">{item.processName}</h4>
                            <p className="text-[11px] text-gray-500">{item.description}</p>
                            <span className="font-mono text-xs font-bold text-emerald-600">
                              Rs. {item.suggestedPrice.toLocaleString()}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => addToCart(item, "process")}
                            className="bg-[#f1edff] text-[#5420d8] hover:bg-[#5420d8] hover:text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )
            ) : Object.keys(groupedServices).length === 0 ? (
              <p className="text-center py-6 text-xs text-gray-400 italic">No matching services found.</p>
            ) : (
              Object.entries(groupedServices).map(([serviceName, items]) => (
                <div key={serviceName} className="rounded-2xl border border-[#ebe7f2] overflow-hidden bg-white">
                  <div className="bg-indigo-600 text-white px-3 py-2 font-bold text-xs flex justify-between items-center">
                    <span>{serviceName}</span>
                    <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold">
                      {items.length} garments
                    </span>
                  </div>
                  <div className="divide-y divide-[#f1edff]">
                    {items.map((item) => (
                      <div key={item.id} className="p-3 flex items-center justify-between hover:bg-[#faf9fc]">
                        <div>
                          <h4 className="font-bold text-gray-800 text-xs">{item.garmentType}</h4>
                          <p className="text-[11px] text-gray-500">{item.includes}</p>
                          <span className="font-mono text-xs font-bold text-emerald-600">
                            Rs. {item.suggestedPrice}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToCart(item, "service")}
                          className="bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart & Notes */}
          {cart.length > 0 && (
            <div className="bg-[#faf9fc] p-4 rounded-2xl border border-[#e2ddec] space-y-3">
              <h4 className="font-bold text-xs text-gray-900 uppercase tracking-wider border-b border-[#f1edff] pb-2">
                Order Items Cart ({totalItemsCount})
              </h4>
              <div className="divide-y divide-[#f1edff] max-h-36 overflow-y-auto">
                {cart.map((ci) => (
                  <div key={ci.uniqueKey} className="py-2 flex justify-between items-center text-xs">
                    <div>
                      <h5 className="font-bold text-gray-800">{ci.name}</h5>
                      <p className="text-[10px] text-gray-500">Rs. {ci.price} each</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateQuantity(ci.uniqueKey, -1)}
                        className="w-6 h-6 bg-gray-200 rounded-md flex items-center justify-center font-bold hover:bg-gray-300"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="font-bold text-xs w-4 text-center">{ci.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(ci.uniqueKey, 1)}
                        className="w-6 h-6 bg-[#f1edff] text-[#5420d8] rounded-md flex items-center justify-center font-bold hover:bg-[#e4dcff]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Order Notes / Special Instructions
                </label>
                <textarea
                  rows={2}
                  placeholder="Special instructions for laundry or delivery..."
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#e2ddec] bg-white p-2.5 text-xs text-gray-900 focus:outline-none resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-[#f1edff] mt-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase text-gray-400 block">Total Value</span>
            <span className="font-mono text-base font-bold text-emerald-600">
              Rs. {totalOrderValue.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2.5 text-xs font-semibold text-gray-600 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || cart.length === 0 || !selectedCustomer}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white px-5 py-2.5 text-xs font-bold shadow-md transition flex items-center gap-1.5"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Confirm & Create Order
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
