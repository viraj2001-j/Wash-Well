
"use client";

import {
  useState,
  useTransition,
} from "react";

import {
  activateUser,
  deactivateUser,
} from "@/app/actions/user-actions";

type UserRole =
  | "SUPERADMIN"
  | "ADMIN"
  | "MANAGER"
  | "CASHIER"
  | "STAFF"
  | "INVENTORY";

type UserListItem = {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
};

type Props = {
  users: UserListItem[];
  currentUserRole:
    | "SUPERADMIN"
    | "ADMIN";
  currentUserId: string;
};

export default function UserList({
  users,
  currentUserRole,
  currentUserId,
}: Props) {
  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [
    processingUserId,
    setProcessingUserId,
  ] = useState<string | null>(
    null
  );

  const [
    error,
    setError,
  ] = useState("");

  const [
    message,
    setMessage,
  ] = useState("");

  function handleDeactivate(
    user: UserListItem
  ) {
    const confirmed =
      window.confirm(
        `Are you sure you want to deactivate ${user.name ?? user.email}?`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setMessage("");
    setProcessingUserId(
      user.id
    );

    startTransition(
      async () => {
        try {
          const result =
            await deactivateUser(
              user.id
            );

          setMessage(
            result.message
          );
        } catch (error) {
          console.error(
            "Deactivate user error:",
            error
          );

          const errorMessage =
            error instanceof
            Error
              ? error.message
              : "Unable to deactivate user.";

          switch (
            errorMessage
          ) {
            case "CANNOT_DEACTIVATE_SELF":
              setError(
                "You cannot deactivate your own account."
              );
              break;

            case "CANNOT_DEACTIVATE_SUPERADMIN":
              setError(
                "A SUPERADMIN account cannot be deactivated."
              );
              break;

            case "CANNOT_DEACTIVATE_ADMIN":
              setError(
                "You are not allowed to deactivate another ADMIN."
              );
              break;

            case "USER_NOT_FOUND":
              setError(
                "User was not found."
              );
              break;

            default:
              setError(
                "Unable to deactivate user."
              );
          }
        } finally {
          setProcessingUserId(
            null
          );
        }
      }
    );
  }

  function handleActivate(
    user: UserListItem
  ) {
    const confirmed =
      window.confirm(
        `Activate ${user.name ?? user.email}?`
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setMessage("");
    setProcessingUserId(
      user.id
    );

    startTransition(
      async () => {
        try {
          const result =
            await activateUser(
              user.id
            );

          setMessage(
            result.message
          );
        } catch (error) {
          console.error(
            "Activate user error:",
            error
          );

          const errorMessage =
            error instanceof
            Error
              ? error.message
              : "Unable to activate user.";

          switch (
            errorMessage
          ) {
            case "CANNOT_MODIFY_SUPERADMIN":
              setError(
                "A SUPERADMIN account cannot be modified."
              );
              break;

            case "CANNOT_MODIFY_ADMIN":
              setError(
                "You are not allowed to modify another ADMIN."
              );
              break;

            case "USER_NOT_FOUND":
              setError(
                "User was not found."
              );
              break;

            default:
              setError(
                "Unable to activate user."
              );
          }
        } finally {
          setProcessingUserId(
            null
          );
        }
      }
    );
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl border">
      <div className="border-b p-5">
        <h2 className="text-xl font-semibold">
          Employees
        </h2>
      </div>

      {error && (
        <div className="mx-5 mt-5 rounded-md bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="mx-5 mt-5 rounded-md bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-sm">
              <th className="p-4">
                Name
              </th>

              <th className="p-4">
                Email
              </th>

              <th className="p-4">
                Role
              </th>

              <th className="p-4">
                Status
              </th>

              <th className="p-4">
                Action
              </th>
            </tr>
          </thead>

          <tbody>
            {users.map(
              (user) => {
                const isSelf =
                  user.id ===
                  currentUserId;

                const isSuperAdmin =
                  user.role ===
                  "SUPERADMIN";

                /*
                 * ADMIN can only manage
                 * lower roles.
                 */
                const adminCanManage =
                  currentUserRole ===
                  "ADMIN" &&
                  user.role !==
                    "ADMIN" &&
                  user.role !==
                    "SUPERADMIN";

                /*
                 * SUPERADMIN can manage
                 * ADMIN and lower roles,
                 * but not SUPERADMIN.
                 */
                const superAdminCanManage =
                  currentUserRole ===
                    "SUPERADMIN" &&
                  !isSuperAdmin;

                const canManage =
                  !isSelf &&
                  (adminCanManage ||
                    superAdminCanManage);

                const isProcessing =
                  processingUserId ===
                  user.id;

                return (
                  <tr
                    key={
                      user.id
                    }
                    className="border-b last:border-0"
                  >
                    <td className="p-4">
                      <div className="font-medium">
                        {user.name ??
                          "—"}
                      </div>
                    </td>

                    <td className="p-4">
                      {user.email}
                    </td>

                    <td className="p-4">
                      <span className="rounded-md bg-gray-100 px-2 py-1 text-xs font-medium">
                        {
                          user.role
                        }
                      </span>
                    </td>

                    <td className="p-4">
                      {user.isActive ? (
                        <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {isSuperAdmin ? (
                        <span className="text-sm text-gray-400">
                          Protected
                        </span>
                      ) : isSelf ? (
                        <span className="text-sm text-gray-400">
                          Current user
                        </span>
                      ) : !canManage ? (
                        <span className="text-sm text-gray-400">
                          Not allowed
                        </span>
                      ) : user.isActive ? (
                        <button
                          type="button"
                          disabled={
                            isPending ||
                            isProcessing
                          }
                          onClick={() =>
                            handleDeactivate(
                              user
                            )
                          }
                          className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing
                            ? "Processing..."
                            : "Deactivate"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={
                            isPending ||
                            isProcessing
                          }
                          onClick={() =>
                            handleActivate(
                              user
                            )
                          }
                          className="rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isProcessing
                            ? "Processing..."
                            : "Activate"}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              }
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
