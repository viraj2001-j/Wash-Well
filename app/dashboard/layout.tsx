import Sidebar from "@/components/Sidebar";
import { requireUser } from "@/lib/auth/authorization";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return (
    <div className="min-h-screen bg-[#f7f6fa]">

      <div className="flex min-h-screen">

        <Sidebar
          role={user.role}
          name={user.name}
          email={user.email}
        />

        <div className="flex min-w-0 flex-1 flex-col">

          {/* Header */}

          <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center justify-between border-b border-[#ebe8f1] bg-white/90 px-5 backdrop-blur-xl sm:px-7 lg:px-9">

            <div className="min-w-0">

              <p className="mb-1 text-[8px] font-bold uppercase tracking-[0.16em] text-[#aaa5b3]">
                Workspace
              </p>

              <h2 className="truncate text-[17px] font-bold tracking-[-0.03em] text-[#17141f]">
                Wash & Well
              </h2>

            </div>

            <div className="flex items-center gap-3">

              <div className="hidden text-right sm:block">

                <p className="max-w-[180px] truncate text-[11px] font-semibold text-[#282330]">
                  {user.name ?? user.email}
                </p>

                <p className="mt-0.5 text-[8px] font-medium uppercase tracking-[0.08em] text-[#aaa5b3]">
                  {user.role}
                </p>

              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eee8ff] text-[10px] font-bold text-[#5420d8] ring-2 ring-white shadow-[0_3px_10px_rgba(84,32,216,0.10)]">
                {(user.name ?? user.email ?? "U")
                  .slice(0, 2)
                  .toUpperCase()}
              </div>

            </div>

          </header>

          {/* Page */}

          <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>

        </div>

      </div>
    </div>
  );
}