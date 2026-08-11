
import {
  requireUserManager,
} from "@/lib/auth/authorization";

import prisma from "@/lib/db";

import CreateUserForm from "@/components/admin/CreateUser";
import UserList from "@/components/admin/UserList";

export default async function UsersPage() {
  /*
   * IMPORTANT:
   *
   * This checks:
   *
   * 1. Supabase authentication
   * 2. Application session
   * 3. Active account
   * 4. SUPERADMIN / ADMIN role
   */
  const currentUser =
    await requireUserManager();

  /*
   * Load users from Prisma.
   */
  const users =
    await prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },

      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
      },
    });

  return (
    <main className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          User Management
        </h1>

        <p className="mt-2 text-gray-500">
          Manage Wash & Well
          employee accounts.
        </p>
      </div>

      <CreateUserForm
        currentUserRole={
          currentUser.role
        }
      />

<UserList
  users={users}
  currentUserRole={currentUser.role}
  currentUserId={currentUser.id}
/>
    </main>
  );
}
