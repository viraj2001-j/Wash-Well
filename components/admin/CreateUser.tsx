
"use client";

import {
  FormEvent,
  useState,
  useTransition,
} from "react";

import { createUser } from "@/app/actions/user-actions";

/*
|--------------------------------------------------------------------------
| Roles that can be created
|--------------------------------------------------------------------------
*/

type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CASHIER"
  | "STAFF"
  | "INVENTORY";

/*
|--------------------------------------------------------------------------
| Props
|--------------------------------------------------------------------------
*/

type Props = {
  currentUserRole:
    | "SUPERADMIN"
    | "ADMIN";
};

/*
|--------------------------------------------------------------------------
| Role lists
|--------------------------------------------------------------------------
*/

const SUPERADMIN_ROLES: UserRole[] =
  [
    "ADMIN",
    "MANAGER",
    "CASHIER",
    "STAFF",
    "INVENTORY",
  ];

const ADMIN_ROLES: UserRole[] =
  [
    "MANAGER",
    "CASHIER",
    "STAFF",
    "INVENTORY",
  ];

/*
|--------------------------------------------------------------------------
| Component
|--------------------------------------------------------------------------
*/

export default function CreateUserForm({
  currentUserRole,
}: Props) {
  /*
   * Determine which roles this administrator
   * can create.
   */
  const roles =
    currentUserRole ===
    "SUPERADMIN"
      ? SUPERADMIN_ROLES
      : ADMIN_ROLES;

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [role, setRole] =
    useState<UserRole>(
      "STAFF"
    );

  const [message, setMessage] =
    useState("");

  const [error, setError] =
    useState("");

  const [
    isPending,
    startTransition,
  ] = useTransition();

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setMessage("");
    setError("");

    startTransition(
      async () => {
        try {
          const result =
            await createUser({
              name,
              email,
              password,
              role,
            });

          if (
            result.success
          ) {
            setMessage(
              `User ${result.user.email} created successfully.`
            );

            /*
             * Clear form.
             */
            setName("");
            setEmail("");
            setPassword("");

            /*
             * Reset role.
             */
            setRole(
              "STAFF"
            );
          }
        } catch (error) {
          console.error(
            "Create user error:",
            error
          );

          const errorMessage =
            error instanceof
            Error
              ? error.message
              : "Unable to create user.";

          switch (
            errorMessage
          ) {
            case "USER_ALREADY_EXISTS":
              setError(
                "A user with this email already exists."
              );
              break;

            case "PASSWORD_TOO_SHORT":
              setError(
                "Password must contain at least 8 characters."
              );
              break;

            case "ROLE_NOT_ALLOWED":
            case "INVALID_ROLE":
              setError(
                "You are not allowed to create a user with this role."
              );
              break;

            case "NAME_REQUIRED":
              setError(
                "Name is required."
              );
              break;

            case "EMAIL_REQUIRED":
              setError(
                "Email is required."
              );
              break;

            case "SUPABASE_SERVICE_ROLE_KEY_MISSING":
              setError(
                "Server authentication configuration is missing."
              );
              break;

            default:
              setError(
                "Unable to create the user."
              );
          }
        }
      }
    );
  }

  /*
  |--------------------------------------------------------------------------
  | UI
  |--------------------------------------------------------------------------
  */

  return (
    <div className="max-w-xl rounded-xl border p-6">
      <h2 className="mb-6 text-xl font-semibold">
        Create Employee
      </h2>

      <form
        onSubmit={
          handleSubmit
        }
        className="space-y-5"
      >
        {/* NAME */}

        <div>
          <label
            htmlFor="name"
            className="mb-1 block text-sm font-medium"
          >
            Full Name
          </label>

          <input
            id="name"
            type="text"
            value={name}
            onChange={(
              event
            ) =>
              setName(
                event.target.value
              )
            }
            required
            autoComplete="name"
            className="w-full rounded-md border p-3"
            placeholder="Employee name"
          />
        </div>

        {/* EMAIL */}

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium"
          >
            Email
          </label>

          <input
            id="email"
            type="email"
            value={email}
            onChange={(
              event
            ) =>
              setEmail(
                event.target.value
              )
            }
            required
            autoComplete="email"
            className="w-full rounded-md border p-3"
            placeholder="employee@example.com"
          />
        </div>

        {/* PASSWORD */}

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium"
          >
            Temporary Password
          </label>

          <input
            id="password"
            type="password"
            value={password}
            onChange={(
              event
            ) =>
              setPassword(
                event.target.value
              )
            }
            minLength={8}
            required
            autoComplete="new-password"
            className="w-full rounded-md border p-3"
            placeholder="Minimum 8 characters"
          />
        </div>

        {/* ROLE */}

        <div>
          <label
            htmlFor="role"
            className="mb-1 block text-sm font-medium"
          >
            Role
          </label>

          <select
            id="role"
            value={role}
            onChange={(
              event
            ) =>
              setRole(
                event.target
                  .value as UserRole
              )
            }
            className="w-full rounded-md border p-3"
          >
            {roles.map(
              (
                availableRole
              ) => (
                <option
                  key={
                    availableRole
                  }
                  value={
                    availableRole
                  }
                >
                  {
                    availableRole
                  }
                </option>
              )
            )}
          </select>
        </div>

        {/* ERROR */}

        {error && (
          <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SUCCESS */}

        {message && (
          <div className="rounded-md bg-green-50 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        {/* SUBMIT */}

        <button
          type="submit"
          disabled={
            isPending
          }
          className="w-full rounded-md bg-black p-3 text-white disabled:opacity-50"
        >
          {isPending
            ? "Creating..."
            : "Create Employee"}
        </button>
      </form>
    </div>
  );
}