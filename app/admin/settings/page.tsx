import {
  requireSuperAdmin,
} from "@/lib/auth/authorization";

export default async function SettingsPage() {
  const user =
    await requireSuperAdmin();

  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">
        System Settings
      </h1>

      <p>
        Only SUPERADMIN can access this page.
      </p>

      <p>
        Logged in as: {user.email}
      </p>
    </main>
  );
}