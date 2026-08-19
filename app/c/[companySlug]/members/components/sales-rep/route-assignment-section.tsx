"use client";

import { MapPin, Plus, Trash2 } from "lucide-react";

type RouteItem = {
  id: string;
  code: string;
  name: string;
  district?: string | null;
  frequency?: string;
  targetCalls?: number;
};

type Props = {
  routes: RouteItem[];
  selectedRouteIds: string[];
  onToggleRoute: (routeId: string) => void;
};

export function RouteAssignmentSection({
  routes,
  selectedRouteIds,
  onToggleRoute,
}: Props) {
  const assignedRoutes = routes.filter((r) => selectedRouteIds.includes(r.id));
  const unassignedRoutes = routes.filter((r) => !selectedRouteIds.includes(r.id));

  return (
    <div className="space-y-4">
      <div className="border-b border-[#f1edff] pb-2">
        <h4 className="text-xs font-bold text-[#17141f]">Route / Beat Assignment</h4>
        <p className="text-[10px] text-gray-500">Assign sales territory routes and visit targets to rep</p>
      </div>

      {/* Selected Assigned Routes */}
      <div>
        <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
          Assigned Routes ({assignedRoutes.length})
        </label>

        {assignedRoutes.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {assignedRoutes.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between rounded-xl border border-[#5420d8]/30 bg-[#f8f6fc] p-3 shadow-xs"
              >
                <div className="flex items-start gap-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#5420d8] text-white shrink-0 mt-0.5">
                    <MapPin className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-[#17141f] text-xs">
                      <span className="text-[#5420d8] font-mono mr-1.5">{r.code}</span>
                      {r.name}
                    </div>
                    <div className="text-[10px] text-gray-500 mt-0.5">
                      {r.district ? `${r.district} • ` : ""}
                      {r.frequency || "DAILY"} • {r.targetCalls || 20} Target Visits
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleRoute(r.id)}
                  className="text-red-500 hover:text-red-700 p-1"
                  title="Remove route"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-300 p-4 text-center text-xs text-gray-500">
            No routes assigned yet. Select from available routes below.
          </div>
        )}
      </div>

      {/* Available Unassigned Routes Selector */}
      {unassignedRoutes.length > 0 && (
        <div className="pt-2 border-t border-gray-100">
          <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">
            Available Routes ({unassignedRoutes.length})
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {unassignedRoutes.map((r) => (
              <div
                key={r.id}
                onClick={() => onToggleRoute(r.id)}
                className="flex items-center justify-between rounded-xl border border-[#e2ddec] bg-white p-3 cursor-pointer hover:border-[#5420d8] hover:bg-[#f8f6fc]/50 transition-all"
              >
                <div>
                  <div className="font-bold text-gray-800 text-xs">
                    <span className="text-gray-500 font-mono mr-1.5">{r.code}</span>
                    {r.name}
                  </div>
                  <div className="text-[10px] text-gray-500 mt-0.5">
                    {r.district ? `${r.district} • ` : ""}
                    {r.frequency || "DAILY"}
                  </div>
                </div>
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-gray-100 text-gray-600 hover:bg-[#5420d8] hover:text-white">
                  <Plus className="h-3.5 w-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
