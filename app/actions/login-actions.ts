
// "use server";

// import { createServerClient } from "@supabase/ssr";
// import { cookies } from "next/headers";

// import prisma from "@/lib/db";
// import { createAppSession } from "@/lib/auth/session";

// export async function createLoginSession() {
//   const cookieStore = await cookies();

//   const supabase =
//     createServerClient(
//       process.env
//         .NEXT_PUBLIC_SUPABASE_URL!,
//       process.env
//         .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
//       {
//         cookies: {
//           getAll() {
//             return cookieStore.getAll();
//           },

//           setAll(cookiesToSet) {
//             cookiesToSet.forEach(
//               ({
//                 name,
//                 value,
//                 options,
//               }) => {
//                 cookieStore.set(
//                   name,
//                   value,
//                   options
//                 );
//               }
//             );
//           },
//         },
//       }
//     );

//   /*
//    * Get the authenticated Supabase user.
//    */
//   const {
//     data: { user: supabaseUser },
//     error,
//   } = await supabase.auth.getUser();

//   if (error || !supabaseUser) {
//     throw new Error(
//       "UNAUTHORIZED"
//     );
//   }

//   /*
//    * Find the corresponding application user.
//    */
//   const user =
//     await prisma.user.findUnique({
//       where: {
//         supabaseId: supabaseUser.id,
//       },
//     });

//   if (!user) {
//     /*
//      * Auth user exists, but there is no
//      * application account.
//      */
//     await supabase.auth.signOut();

//     throw new Error(
//       "APPLICATION_USER_NOT_FOUND"
//     );
//   }

//   /*
//    * Account disabled.
//    */
//   if (!user.isActive) {
//     await supabase.auth.signOut();

//     throw new Error(
//       "ACCOUNT_DISABLED"
//     );
//   }

//   /*
//    * Create exactly one application session.
//    *
//    * Existing sessions are revoked.
//    */
//   await createAppSession(user.id);

//   return {
//     success: true,
//     role: user.role,
//   };
// }



"use server";

import { createClient } from "@/lib/supabase/server";

import prisma from "@/lib/db";
import { createAppSession } from "@/lib/auth/session";

export async function createLoginSession() {
  const supabase = await createClient();

  /*
   * Get the authenticated Supabase user.
   */
  const {
    data: { user: supabaseUser },
    error,
  } = await supabase.auth.getUser();

  if (error || !supabaseUser) {
    throw new Error("UNAUTHORIZED");
  }

  /*
   * Find the corresponding application user.
   */
  const user = await prisma.user.findUnique({
    where: {
      supabaseId: supabaseUser.id,
    },
  });

  if (!user) {
    /*
     * Supabase account exists,
     * but application account does not.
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

  if (user.role === "SUPERADMIN") {
    await createAppSession(user.id, null);
    return {
      success: true,
      role: user.role,
      companyId: null,
      redirectTo: "/admin/companies",
    };
  }

  /*
   * For Company Users, resolve their active company membership
   * and bind the company session directly.
   */
  const companyUser = await prisma.companyUser.findFirst({
    where: {
      userId: user.id,
      isActive: true,
    },
    include: {
      company: true,
    },
  });

  if (!companyUser || !companyUser.company.isActive) {
    await supabase.auth.signOut();
    throw new Error("COMPANY_ACCESS_DENIED");
  }

  await createAppSession(user.id, companyUser.companyId);

  const isDriverOrRep =
    companyUser.role === "REP" ||
    companyUser.role === "DRIVER" ||
    user.role === "REP" ||
    user.role === "DRIVER";

  const targetDashboard = isDriverOrRep
    ? `/c/${companyUser.company.slug}/driver/dashboard`
    : `/c/${companyUser.company.slug}/dashboard`;

  return {
    success: true,
    role: companyUser.role,
    companyId: companyUser.companyId,
    redirectTo: targetDashboard,
  };
}