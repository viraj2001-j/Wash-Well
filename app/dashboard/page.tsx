import {
  ArrowUpRight,
  Package,
  Users,
  WashingMachine,
  Truck,
} from "lucide-react";

import { requireUser } from "@/lib/auth/authorization";

export default async function DashboardPage() {
  const user = await requireUser();

  return (
    <div className="mx-auto w-full max-w-[1500px]">

      {/* =====================================================
          PAGE INTRO
      ====================================================== */}

      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

        <div>
          <p className="mb-2 text-[9px] font-bold uppercase tracking-[0.16em] text-[#5420d8]">
            Overview
          </p>

          <h1 className="text-[28px] font-bold tracking-[-0.045em] text-[#17141f]">
            Dashboard
          </h1>

          <p className="mt-1.5 text-[11px] text-[#918b99]">
            Welcome back,{" "}
            <span className="font-semibold text-[#514a5d]">
              {user.name ?? user.email}
            </span>
          </p>
        </div>

        <div className="rounded-full border border-[#e9e4f1] bg-white px-3.5 py-2 text-[9px] font-semibold text-[#777080] shadow-[0_3px_12px_rgba(30,20,60,0.035)]">
          {user.role}
        </div>

      </div>

      {/* =====================================================
          STAT CARDS
      ====================================================== */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <DashboardCard
          label="Total Orders"
          value="0"
          description="Orders received"
          icon={Package}
        />

        <DashboardCard
          label="Customers"
          value="0"
          description="Registered customers"
          icon={Users}
        />

        <DashboardCard
          label="Processing"
          value="0"
          description="Laundry in progress"
          icon={WashingMachine}
        />

        <DashboardCard
          label="Deliveries"
          value="0"
          description="Pickup & delivery"
          icon={Truck}
        />

      </div>

      {/* =====================================================
          MAIN CONTENT
      ====================================================== */}

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">

        <div className="rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-[0_5px_24px_rgba(35,20,70,0.04)]">

          <div className="flex items-center justify-between">

            <div>
              <p className="text-[12px] font-bold text-[#27222f]">
                Recent activity
              </p>

              <p className="mt-1 text-[9px] text-[#aaa5b1]">
                Latest laundry system activity
              </p>
            </div>

            <button
              type="button"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f1edff] text-[#5420d8] transition hover:bg-[#e9e2ff]"
            >
              <ArrowUpRight
                className="h-4 w-4"
                strokeWidth={1.8}
              />
            </button>

          </div>

          <div className="mt-8 flex min-h-[180px] items-center justify-center rounded-[16px] border border-dashed border-[#e6e1ee] bg-[#fcfbfd]">

            <div className="text-center">

              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-[13px] bg-[#f1edff] text-[#5420d8]">
                <WashingMachine
                  className="h-5 w-5"
                  strokeWidth={1.7}
                />
              </div>

              <p className="mt-3 text-[11px] font-semibold text-[#5b5365]">
                No activity yet
              </p>

              <p className="mt-1 text-[9px] text-[#aaa5b1]">
                New activity will appear here.
              </p>

            </div>

          </div>

        </div>

        <div className="rounded-[20px] border border-[#ebe7f2] bg-[#f1edff] p-5">

          <p className="text-[12px] font-bold text-[#30264a]">
            System status
          </p>

          <p className="mt-1 text-[9px] text-[#89809b]">
            Current platform status
          </p>

          <div className="mt-6 rounded-[15px] bg-white p-4">

            <div className="flex items-center gap-3">

              <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#eafaf2]">
                <span className="h-2 w-2 rounded-full bg-[#43c889] shadow-[0_0_8px_rgba(67,200,137,0.45)]" />
              </span>

              <div>
                <p className="text-[10px] font-bold text-[#302a39]">
                  All systems operational
                </p>

                <p className="mt-1 text-[8px] text-[#aaa3b0]">
                  Everything is running smoothly.
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

function DashboardCard({
  label,
  value,
  description,
  icon: Icon,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="group rounded-[20px] border border-[#ebe7f2] bg-white p-5 shadow-[0_5px_24px_rgba(35,20,70,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(35,20,70,0.07)]">

      <div className="flex items-start justify-between">

        <div>
          <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#aaa5b1]">
            {label}
          </p>

          <p className="mt-3 text-[25px] font-bold tracking-[-0.04em] text-[#201b27]">
            {value}
          </p>

          <p className="mt-1 text-[9px] text-[#aaa5b1]">
            {description}
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-[#f1edff] text-[#5420d8] transition group-hover:bg-[#5420d8] group-hover:text-white">
          <Icon
            className="h-[17px] w-[17px]"
            strokeWidth={1.7}
          />
        </div>

      </div>

    </div>
  );
}