"use client";

import { Route as RouteIcon, CheckCircle2, XCircle, UserCheck } from "lucide-react";

type RouteStatsProps = {
  totalRoutes: number;
  activeRoutes: number;
  inactiveRoutes: number;
  assignedRoutes: number;
};

export function RouteStats({
  totalRoutes,
  activeRoutes,
  inactiveRoutes,
  assignedRoutes,
}: RouteStatsProps) {
  const cards = [
    {
      label: "Total Routes",
      value: totalRoutes,
      icon: RouteIcon,
      color: "text-[#5420d8]",
      bg: "bg-[#f1edff]",
      border: "border-[#e2ddec]",
    },
    {
      label: "Active",
      value: activeRoutes,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50",
      border: "border-emerald-100",
    },
    {
      label: "Inactive",
      value: inactiveRoutes,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-100",
    },
    {
      label: "Assigned",
      value: assignedRoutes,
      icon: UserCheck,
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "border-amber-100",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`flex items-center justify-between rounded-2xl bg-white p-4 sm:p-5 border ${card.border} shadow-xs transition hover:shadow-sm`}
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                {card.label}
              </p>
              <h3 className="mt-1 text-2xl font-extrabold text-[#17141f]">
                {card.value}
              </h3>
            </div>
            <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${card.bg} ${card.color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </div>
  );
}
