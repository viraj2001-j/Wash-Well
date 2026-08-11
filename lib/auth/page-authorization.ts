import {
  redirect,
} from "next/navigation";

import {
  requireUser,
  type Role,
} from "@/lib/auth/authorization";

import {
  PAGE_PERMISSIONS,
} from "@/lib/auth/permissions";

export async function requirePageAccess(
  page: keyof typeof PAGE_PERMISSIONS
) {
  const user =
    await requireUser();

  const allowedRoles =
    PAGE_PERMISSIONS[page];

  const hasAccess =
    allowedRoles.includes(
      user.role as never
    );

  if (!hasAccess) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}