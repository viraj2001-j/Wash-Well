
"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

import prisma from "@/lib/db";
import { createAppSession } from "@/lib/auth/session";

export async function createLoginSession() {
  const cookieStore = await cookies();

  const supabase =
    createServerClient(
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!,
      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) => {
                cookieStore.set(
                  name,
                  value,
                  options
                );
              }
            );
          },
        },
      }
    );

  /*
   * Get the authenticated Supabase user.
   */
  const {
    data: { user: supabaseUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !supabaseUser) {
    throw new Error(
      "UNAUTHORIZED"
    );
  }

  /*
   * Find the corresponding application user.
   */
  const user =
    await prisma.user.findUnique({
      where: {
        supabaseId: supabaseUser.id,
      },
    });

  if (!user) {
    /*
     * Auth user exists, but there is no
     * application account.
     */
    await supabase.auth.signOut();

    throw new Error(
      "APPLICATION_USER_NOT_FOUND"
    );
  }

  /*
   * Account disabled.
   */
  if (!user.isActive) {
    await supabase.auth.signOut();

    throw new Error(
      "ACCOUNT_DISABLED"
    );
  }

  /*
   * Create exactly one application session.
   *
   * Existing sessions are revoked.
   */
  await createAppSession(user.id);

  return {
    success: true,
    role: user.role,
  };
}
