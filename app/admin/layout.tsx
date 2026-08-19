
import Sidebar from "@/components/Sidebar";
import { requireSuperAdmin } from "@/lib/auth/authorization";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireSuperAdmin();

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar
        role={user.role}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header */}
        {/* <header className="flex h-20 items-center justify-between border-b bg-white px-8">
          <div>
            <h2 className="text-lg font-semibold">
              Wash & Well
            </h2>

            <p className="text-sm text-gray-500">
              Laundry Management System
            </p>
          </div>

          <div className="text-right">
            <p className="text-sm font-medium">
              {user.name ??
                user.email}
            </p>

            <p className="text-xs text-gray-500">
              {user.role}
            </p>
          </div>
        </header> */}

        {/* Page */}
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
