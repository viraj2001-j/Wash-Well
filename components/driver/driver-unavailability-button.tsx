"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserX, AlertTriangle, CheckCircle2 } from "lucide-react";

interface DriverUnavailabilityButtonProps {
  companySlug: string;
  routes: Array<{
    id: string;
    code: string;
    name: string;
    primaryRepId?: string | null;
    backupRepId?: string | null;
    backupRep?: { name?: string | null; email?: string } | null;
  }>;
  currentUserId: string;
}

export function DriverUnavailabilityButton({
  companySlug,
  routes,
  currentUserId,
}: DriverUnavailabilityButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedRouteId, setSelectedRouteId] = useState(routes[0]?.id || "");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  // Filter routes where user is the primary driver
  const primaryRoutes = routes.filter((r) => r.primaryRepId === currentUserId);

  if (primaryRoutes.length === 0) return null;

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleConfirm = async () => {
    if (!selectedRouteId) return;
    setLoading(true);

    try {
      const res = await fetch(`/api/company/${companySlug}/driver/unavailability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          routeId: selectedRouteId,
          reason,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        showToast(data.error || "Failed to update availability.", "error");
      } else {
        showToast(
          data.message || "Availability updated. Your backup driver has been assigned for today.",
          "success"
        );
        setIsOpen(false);
        setReason("");
        router.refresh();
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "An unexpected error occurred.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => {
          setSelectedRouteId(primaryRoutes[0]?.id || "");
          setIsOpen(true);
        }}
        className="flex items-center gap-2 px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs shadow-xs transition self-start sm:self-auto"
      >
        <UserX className="h-4 w-4" />
        I Can't Work Today
      </button>

      {/* Confirmation Dialog Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-600">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-900">Can't Work Today?</h3>
                <p className="text-xs text-gray-500">
                  Mark yourself unavailable for today's assigned route.
                </p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Select Route</label>
                <select
                  value={selectedRouteId}
                  onChange={(e) => setSelectedRouteId(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {primaryRoutes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.code} — {r.name} (Backup: {r.backupRep?.name || r.backupRep?.email || "None"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason (Optional)</label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Sick leave, vehicle issue, emergency..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 p-2.5 rounded-xl font-medium">
                Note: Your permanent route assignment will NOT be changed. Your assigned backup driver will be activated for today only.
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setIsOpen(false)}
                disabled={loading}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold text-xs transition"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs shadow-xs transition flex items-center gap-1.5"
              >
                {loading ? "Updating..." : "Confirm Unavailability"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification Container */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-white shadow-lg transition-all ${
            toast.type === "success" ? "bg-emerald-600" : "bg-red-600"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}
