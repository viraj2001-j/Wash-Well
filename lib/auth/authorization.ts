import { redirect } from "next/navigation";
import prisma from "@/lib/db";
import { getAppSession } from "@/lib/auth/session";
import { createClient } from "@/lib/supabase/server";
import { Role } from "@/app/generated/prisma/client";

export { Role };

// // import { createServerClient } from "@supabase/ssr";
// // import { cookies } from "next/headers";
// // import { redirect } from "next/navigation";

// // import prisma from "@/lib/db";
// // import { getAppSession } from "@/lib/auth/session";

// // /*
// // |--------------------------------------------------------------------------
// // | Roles
// // |--------------------------------------------------------------------------
// // */

// // export const ROLES = [
// //   "SUPERADMIN",
// //   "ADMIN",
// //   "MANAGER",
// //   "CASHIER",
// //   "STAFF",
// //   "INVENTORY",
// // ] as const;

// // export type Role =
// //   (typeof ROLES)[number];

// // /*
// // |--------------------------------------------------------------------------
// // | Manager roles
// // |--------------------------------------------------------------------------
// // |
// // | Only these two roles can access user management.
// // |
// // */

// // export type ManagerRole =
// //   | "SUPERADMIN"
// //   | "ADMIN";

// // /*
// // |--------------------------------------------------------------------------
// // | Manager user
// // |--------------------------------------------------------------------------
// // |
// // | This is intentionally narrower than Prisma's
// // | full User role type.
// // |
// // */

// // export type ManagerUser = {
// //   id: string;
// //   supabaseId: string;
// //   email: string;
// //   name: string | null;

// //   role: ManagerRole;

// //   isActive: boolean;

// //   createdAt: Date;
// //   updatedAt: Date;
// // };

// // /*
// // |--------------------------------------------------------------------------
// // | Get Supabase authenticated user
// // |--------------------------------------------------------------------------
// // */

// // async function getSupabaseUser() {
// //   const cookieStore =
// //     await cookies();

// //   const supabase =
// //     createServerClient(
// //       process.env
// //         .NEXT_PUBLIC_SUPABASE_URL!,
// //       process.env
// //         .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
// //       {
// //         cookies: {
// //           getAll() {
// //             return cookieStore.getAll();
// //           },

// //           setAll(cookiesToSet) {
// //             /*
// //              * Supabase session refresh is
// //              * handled by middleware.
// //              */
// //           },
// //         },
// //       }
// //     );

// //   const {
// //     data: {
// //       user,
// //     },
// //     error,
// //   } =
// //     await supabase.auth.getUser();

// //   if (
// //     error ||
// //     !user
// //   ) {
// //     return null;
// //   }

// //   return user;
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | Get current application user
// // |--------------------------------------------------------------------------
// // */

// // export async function getCurrentUser() {
// //   /*
// //    * 1. Check Supabase authentication.
// //    */
// //   const supabaseUser =
// //     await getSupabaseUser();

// //   if (!supabaseUser) {
// //     return null;
// //   }

// //   /*
// //    * 2. Check our application session.
// //    */
// //   const session =
// //     await getAppSession();

// //   if (!session) {
// //     return null;
// //   }

// //   /*
// //    * 3. Make sure the application session
// //    * belongs to the authenticated Supabase user.
// //    */
// //   if (
// //     session.user.supabaseId !==
// //     supabaseUser.id
// //   ) {
// //     return null;
// //   }

// //   /*
// //    * 4. Account must be active.
// //    */
// //   if (
// //     !session.user.isActive
// //   ) {
// //     return null;
// //   }

// //   return session.user;
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | Require authenticated user
// // |--------------------------------------------------------------------------
// // */

// // export async function requireUser() {
// //   const user =
// //     await getCurrentUser();

// //   if (!user) {
// //     redirect(
// //       "/login?reason=session_expired"
// //     );
// //   }

// //   return user;
// // }


// // export async function getCurrentSession() {
// //   const supabaseUser =
// //     await getSupabaseUser();

// //   if (!supabaseUser) {
// //     return null;
// //   }

// //   const session =
// //     await getAppSession();

// //   if (!session) {
// //     return null;
// //   }

// //   if (
// //     session.user.supabaseId !==
// //     supabaseUser.id
// //   ) {
// //     return null;
// //   }

// //   if (!session.user.isActive) {
// //     return null;
// //   }

// //   return session;
// // }
// // /*
// // |--------------------------------------------------------------------------
// // | Require specific roles
// // |--------------------------------------------------------------------------
// // */

// // export async function requireRole(
// //   allowedRoles: Role[]
// // ) {
// //   const user =
// //     await requireUser();

// //   if (
// //     !allowedRoles.includes(
// //       user.role as Role
// //     )
// //   ) {
// //     redirect(
// //       "/unauthorized"
// //     );
// //   }

// //   return user;
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | SUPERADMIN only
// // |--------------------------------------------------------------------------
// // */

// // export async function requireSuperAdmin() {
// //   const user =
// //     await requireUser();

// //   if (
// //     user.role !==
// //     "SUPERADMIN"
// //   ) {
// //     redirect(
// //       "/unauthorized"
// //     );
// //   }

// //   return user;
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | ADMIN + SUPERADMIN
// // |--------------------------------------------------------------------------
// // */

// // export async function requireAdmin() {
// //   const user =
// //     await requireUser();

// //   if (
// //     user.role !== "SUPERADMIN" &&
// //     user.role !== "ADMIN"
// //   ) {
// //     redirect(
// //       "/unauthorized"
// //     );
// //   }

// //   return user;
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | USER MANAGEMENT
// // |--------------------------------------------------------------------------
// // |
// // | This function has an explicit return type.
// // |
// // | Therefore TypeScript knows:
// // |
// // | currentUser.role
// // |
// // | is ONLY:
// // |
// // | SUPERADMIN | ADMIN
// // |
// // */

// // export async function requireUserManager(): Promise<{
// //   id: string;
// //   supabaseId: string;
// //   email: string;
// //   name: string | null;
// //   role: "SUPERADMIN" | "ADMIN";
// //   isActive: boolean;
// //   createdAt: Date;
// //   updatedAt: Date;
// // }> {
// //   const user = await requireUser();

// //   if (
// //     user.role !== "SUPERADMIN" &&
// //     user.role !== "ADMIN"
// //   ) {
// //     redirect("/unauthorized");
// //   }

// //   return user as {
// //     id: string;
// //     supabaseId: string;
// //     email: string;
// //     name: string | null;
// //     role: "SUPERADMIN" | "ADMIN";
// //     isActive: boolean;
// //     createdAt: Date;
// //     updatedAt: Date;
// //   };
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | INVENTORY ACCESS
// // |--------------------------------------------------------------------------
// // */

// // export async function requireInventoryAccess() {
// //   return requireRole([
// //     "SUPERADMIN",
// //     "ADMIN",
// //     "MANAGER",
// //     "INVENTORY",
// //   ]);
// // }

// // /*
// // |--------------------------------------------------------------------------
// // | MANAGEMENT ACCESS
// // |--------------------------------------------------------------------------
// // */

// // export async function requireManagerAccess() {
// //   return requireRole([
// //     "SUPERADMIN",
// //     "ADMIN",
// //     "MANAGER",
// //   ]);
// // }



// // lib/auth/authorization.ts

// import { createServerClient } from "@supabase/ssr";
// import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

// import prisma from "@/lib/db";

// import {
//   getAppSession,
// } from "@/lib/auth/session";

// /*
// |--------------------------------------------------------------------------
// | Roles
// |--------------------------------------------------------------------------
// */

// export const ROLES = [
//   "SUPERADMIN",
//   "ADMIN",
//   "MANAGER",
//   "CASHIER",
//   "STAFF",
//   "INVENTORY",
// ] as const;

// export type Role =
//   (typeof ROLES)[number];

// /*
// |--------------------------------------------------------------------------
// | Company Roles
// |--------------------------------------------------------------------------
// |
// | SUPERADMIN is a global role.
// |
// | Company users normally use:
// |
// | ADMIN
// | MANAGER
// | CASHIER
// | STAFF
// | INVENTORY
// |
// |--------------------------------------------------------------------------
// */

// export const COMPANY_ROLES = [
//   "ADMIN",
//   "MANAGER",
//   "CASHIER",
//   "STAFF",
//   "INVENTORY",
// ] as const;

// export type CompanyRole =
//   (typeof COMPANY_ROLES)[number];

// /*
// |--------------------------------------------------------------------------
// | Manager roles
// |--------------------------------------------------------------------------
// */

// export type ManagerRole =
//   | "SUPERADMIN"
//   | "ADMIN";

// /*
// |--------------------------------------------------------------------------
// | Manager user
// |--------------------------------------------------------------------------
// */

// export type ManagerUser = {
//   id: string;

//   supabaseId: string;

//   email: string;

//   name: string | null;

//   role: ManagerRole;

//   isActive: boolean;

//   createdAt: Date;

//   updatedAt: Date;
// };

// /*
// |--------------------------------------------------------------------------
// | Get Supabase authenticated user
// |--------------------------------------------------------------------------
// */

// async function getSupabaseUser() {
//   const cookieStore =
//     await cookies();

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
//             /*
//              * Supabase session refresh is
//              * handled by middleware.
//              */
//           },
//         },
//       }
//     );

//   const {
//     data: {
//       user,
//     },
//     error,
//   } =
//     await supabase.auth.getUser();

//   if (
//     error ||
//     !user
//   ) {
//     return null;
//   }

//   return user;
// }

// /*
// |--------------------------------------------------------------------------
// | Get current application user
// |--------------------------------------------------------------------------
// |
// | IMPORTANT:
// |
// | This returns the GLOBAL application user.
// |
// | It does not change based on companyId.
// |
// | Existing global dashboard code can continue
// | using:
// |
// | const user = await requireUser();
// |
// |--------------------------------------------------------------------------
// */

// export async function getCurrentUser() {
//   /*
//    * 1. Check Supabase authentication.
//    */
//   const supabaseUser =
//     await getSupabaseUser();

//   if (!supabaseUser) {
//     return null;
//   }

//   /*
//    * 2. Check application session.
//    */
//   const session =
//     await getAppSession();

//   if (!session) {
//     return null;
//   }

//   /*
//    * 3. Make sure application session
//    * belongs to authenticated Supabase user.
//    */
//   if (
//     session.user.supabaseId !==
//     supabaseUser.id
//   ) {
//     return null;
//   }

//   /*
//    * 4. Account must be active.
//    */
//   if (
//     !session.user.isActive
//   ) {
//     return null;
//   }

//   return session.user;
// }

// /*
// |--------------------------------------------------------------------------
// | Get current application session
// |--------------------------------------------------------------------------
// |
// | This is useful when you need to know:
// |
// | - global session
// | - company session
// | - company ID
// | - company information
// |
// |--------------------------------------------------------------------------
// */

// export async function getCurrentSession() {
//   const supabaseUser =
//     await getSupabaseUser();

//   if (!supabaseUser) {
//     return null;
//   }

//   const session =
//     await getAppSession();

//   if (!session) {
//     return null;
//   }

//   if (
//     session.user.supabaseId !==
//     supabaseUser.id
//   ) {
//     return null;
//   }

//   if (
//     !session.user.isActive
//   ) {
//     return null;
//   }

//   return session;
// }

// /*
// |--------------------------------------------------------------------------
// | Require authenticated user
// |--------------------------------------------------------------------------
// |
// | EXISTING BEHAVIOR
// |
// | This is intentionally NOT changed.
// |
// |--------------------------------------------------------------------------
// */

// export async function requireUser() {
//   const user =
//     await getCurrentUser();

//   if (!user) {
//     redirect(
//       "/login?reason=session_expired"
//     );
//   }

//   return user;
// }

// /*
// |--------------------------------------------------------------------------
// | Require global session
// |--------------------------------------------------------------------------
// |
// | Use this for:
// |
// | /dashboard
// | /admin/*
// | Super Admin pages
// | Global user management
// | Company management
// |
// |--------------------------------------------------------------------------
// */

// export async function requireGlobalSession() {
//   const session =
//     await getCurrentSession();

//   if (!session) {
//     redirect(
//       "/login?reason=session_expired"
//     );
//   }

//   if (
//     session.companyId !== null
//   ) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   return session;
// }

// /*
// |--------------------------------------------------------------------------
// | Require company session
// |--------------------------------------------------------------------------
// |
// | This guarantees that the current session
// | belongs to a company.
// |
// |--------------------------------------------------------------------------
// */

// export async function requireCompanySession() {
//   const session =
//     await getCurrentSession();

//   if (!session) {
//     redirect(
//       "/company/login?reason=session_expired"
//     );
//   }

//   if (
//     !session.companyId
//   ) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   if (
//     !session.company
//   ) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   return session;
// }

// /*
// |--------------------------------------------------------------------------
// | Require specific GLOBAL roles
// |--------------------------------------------------------------------------
// */

// export async function requireRole(
//   allowedRoles: Role[]
// ) {
//   const session =
//     await requireGlobalSession();

//   const user =
//     session.user;

//   if (
//     !allowedRoles.includes(
//       user.role as Role
//     )
//   ) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   return user;
// }

// /*
// |--------------------------------------------------------------------------
// | SUPERADMIN only
// |--------------------------------------------------------------------------
// */

// export async function requireSuperAdmin() {
//   const user =
//     await requireRole([
//       "SUPERADMIN",
//     ]);

//   return user;
// }

// /*
// |--------------------------------------------------------------------------
// | ADMIN + SUPERADMIN
// |--------------------------------------------------------------------------
// */

// export async function requireAdmin() {
//   const user =
//     await requireRole([
//       "SUPERADMIN",
//       "ADMIN",
//     ]);

//   return user;
// }

// /*
// |--------------------------------------------------------------------------
// | USER MANAGEMENT
// |--------------------------------------------------------------------------
// |
// | Only GLOBAL:
// |
// | SUPERADMIN
// | ADMIN
// |
// |--------------------------------------------------------------------------
// */

// export async function requireUserManager(): Promise<{
//   id: string;

//   supabaseId: string;

//   email: string;

//   name: string | null;

//   role:
//     | "SUPERADMIN"
//     | "ADMIN";

//   isActive: boolean;

//   createdAt: Date;

//   updatedAt: Date;
// }> {
//   const user =
//     await requireRole([
//       "SUPERADMIN",
//       "ADMIN",
//     ]);

//   return user as {
//     id: string;

//     supabaseId: string;

//     email: string;

//     name: string | null;

//     role:
//       | "SUPERADMIN"
//       | "ADMIN";

//     isActive: boolean;

//     createdAt: Date;

//     updatedAt: Date;
//   };
// }

// /*
// |--------------------------------------------------------------------------
// | INVENTORY ACCESS - GLOBAL
// |--------------------------------------------------------------------------
// */

// export async function requireInventoryAccess() {
//   return requireRole([
//     "SUPERADMIN",
//     "ADMIN",
//     "MANAGER",
//     "INVENTORY",
//   ]);
// }

// /*
// |--------------------------------------------------------------------------
// | MANAGEMENT ACCESS - GLOBAL
// |--------------------------------------------------------------------------
// */

// export async function requireManagerAccess() {
//   return requireRole([
//     "SUPERADMIN",
//     "ADMIN",
//     "MANAGER",
//   ]);
// }

// /*
// |--------------------------------------------------------------------------
// | COMPANY USER
// |--------------------------------------------------------------------------
// |
// | Get the company membership for the current
// | company session.
// |
// | IMPORTANT:
// |
// | The company role comes from CompanyUser.role,
// | NOT User.role.
// |
// |--------------------------------------------------------------------------
// */

// export async function getCurrentCompanyUser() {
//   const session =
//     await requireCompanySession();

//   const companyId =
//     session.companyId;

//   if (!companyId) {
//     return null;
//   }

//   const companyUser =
//     await prisma.companyUser.findUnique({
//       where: {
//         userId_companyId: {
//           userId:
//             session.user.id,

//           companyId,
//         },
//       },

//       include: {
//         company: true,
//       },
//     });

//   if (!companyUser) {
//     return null;
//   }

//   /*
//    * Company membership must be active.
//    */
//   if (
//     !companyUser.isActive
//   ) {
//     return null;
//   }

//   /*
//    * Company itself must be active.
//    */
//   if (
//     !companyUser.company.isActive
//   ) {
//     return null;
//   }

//   return companyUser;
// }

// /*
// |--------------------------------------------------------------------------
// | REQUIRE COMPANY USER
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyUser() {
//   const companyUser =
//     await getCurrentCompanyUser();

//   if (!companyUser) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   return companyUser;
// }

// /*
// |--------------------------------------------------------------------------
// | REQUIRE COMPANY ROLE
// |--------------------------------------------------------------------------
// |
// | Example:
// |
// | requireCompanyRole([
// |   "ADMIN",
// |   "MANAGER"
// | ]);
// |
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyRole(
//   allowedRoles: CompanyRole[]
// ) {
//   const companyUser =
//     await requireCompanyUser();

//   if (
//     !allowedRoles.includes(
//       companyUser.role as CompanyRole
//     )
//   ) {
//     redirect(
//       "/unauthorized"
//     );
//   }

//   return companyUser;
// }

// /*
// |--------------------------------------------------------------------------
// | COMPANY ADMIN ACCESS
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyAdmin() {
//   return requireCompanyRole([
//     "ADMIN",
//   ]);
// }

// /*
// |--------------------------------------------------------------------------
// | COMPANY MANAGEMENT ACCESS
// |--------------------------------------------------------------------------
// |
// | ADMIN + MANAGER
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyManagerAccess() {
//   return requireCompanyRole([
//     "ADMIN",
//     "MANAGER",
//   ]);
// }

// /*
// |--------------------------------------------------------------------------
// | COMPANY INVENTORY ACCESS
// |--------------------------------------------------------------------------
// |
// | ADMIN
// | MANAGER
// | INVENTORY
// |
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyInventoryAccess() {
//   return requireCompanyRole([
//     "ADMIN",
//     "MANAGER",
//     "INVENTORY",
//   ]);
// }

// /*
// |--------------------------------------------------------------------------
// | COMPANY STAFF ACCESS
// |--------------------------------------------------------------------------
// |
// | All normal company employees.
// |--------------------------------------------------------------------------
// */

// export async function requireCompanyStaffAccess() {
//   return requireCompanyRole([
//     "ADMIN",
//     "MANAGER",
//     "CASHIER",
//     "STAFF",
//     "INVENTORY",
//   ]);
// }






async function getSupabaseUser() {
  const supabase = await createClient();

  const {
    data: {
      user,
    },
    error,
  } =
    await supabase.auth.getUser();

  if (
    error ||
    !user
  ) {
    return null;
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| Get current application user
|--------------------------------------------------------------------------
*/

export async function getCurrentUser() {
  /*
   * 1. Check Supabase authentication.
   */

  const supabaseUser =
    await getSupabaseUser();

  if (!supabaseUser) {
    return null;
  }

  /*
   * 2. Check application session.
   */

  const session =
    await getAppSession();

  if (!session) {
    return null;
  }

  /*
   * 3. Make sure application session
   * belongs to Supabase user.
   */

  if (
    session.user.supabaseId !==
    supabaseUser.id
  ) {
    return null;
  }

  /*
   * 4. Account must be active.
   */

  if (
    !session.user.isActive
  ) {
    return null;
  }

  return session.user;
}

/*
|--------------------------------------------------------------------------
| Get current application session
|--------------------------------------------------------------------------
*/

export async function getCurrentSession() {
  const supabaseUser =
    await getSupabaseUser();

  if (!supabaseUser) {
    return null;
  }

  const session =
    await getAppSession();

  if (!session) {
    return null;
  }

  /*
   * Make sure session belongs
   * to authenticated Supabase user.
   */

  if (
    session.user.supabaseId !==
    supabaseUser.id
  ) {
    return null;
  }

  /*
   * User must still be active.
   */

  if (
    !session.user.isActive
  ) {
    return null;
  }

  return session;
}

/*
|--------------------------------------------------------------------------
| Require authenticated user
|--------------------------------------------------------------------------
*/

export async function requireUser() {
  const user =
    await getCurrentUser();

  if (!user) {
    redirect(
      "/login?reason=session_expired"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| Require specific roles
|--------------------------------------------------------------------------
*/

export async function requireRole(
  allowedRoles: Role[]
) {
  const user =
    await requireUser();

  if (
    !allowedRoles.includes(
      user.role as Role
    )
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| SUPERADMIN only
|--------------------------------------------------------------------------
*/

export async function requireSuperAdmin() {
  const user =
    await requireUser();

  if (
    user.role !==
    "SUPERADMIN"
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| ADMIN + SUPERADMIN
|--------------------------------------------------------------------------
*/

export async function requireAdmin() {
  const user =
    await requireUser();

  if (
    user.role !== "SUPERADMIN" &&
    user.role !== "ADMIN"
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user;
}

/*
|--------------------------------------------------------------------------
| USER MANAGEMENT
|--------------------------------------------------------------------------
*/

export async function requireUserManager(): Promise<{
  id: string;
  supabaseId: string;
  email: string;
  name: string | null;
  role: "SUPERADMIN" | "ADMIN";
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}> {
  const user =
    await requireUser();

  if (
    user.role !== "SUPERADMIN" &&
    user.role !== "ADMIN"
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return user as {
    id: string;
    supabaseId: string;
    email: string;
    name: string | null;
    role: "SUPERADMIN" | "ADMIN";
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
}

/*
|--------------------------------------------------------------------------
| INVENTORY ACCESS
|--------------------------------------------------------------------------
*/

export async function requireInventoryAccess() {
  return requireRole([
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
    "INVENTORY",
  ]);
}

/*
|--------------------------------------------------------------------------
| MANAGEMENT ACCESS
|--------------------------------------------------------------------------
*/

export async function requireManagerAccess() {
  return requireRole([
    "SUPERADMIN",
    "ADMIN",
    "MANAGER",
  ]);
}


/*
|--------------------------------------------------------------------------
| COMPANY SESSION
|--------------------------------------------------------------------------
|
| These functions are NEW.
|
| A company session must have:
|
| session.companyId !== null
|
|--------------------------------------------------------------------------
*/

/*
|--------------------------------------------------------------------------
| Get current company session
|--------------------------------------------------------------------------
|
| Returns the full application session
| only when the current session belongs
| to a company.
|
*/

export async function getCurrentCompanySession() {
  const session =
    await getCurrentSession();

  if (!session) {
    return null;
  }

  /*
   * Global session:
   *
   * companyId = null
   *
   * Therefore it is NOT a company session.
   */

  if (!session.companyId) {
    return null;
  }

  /*
   * Make sure the company still exists
   * and is active.
   */

  const company =
    await prisma.company.findUnique({
      where: {
        id: session.companyId,
      },
      select: {
        id: true,
        name: true,
        code: true,
        slug: true,
        isActive: true,
      },
    });

  if (
    !company ||
    !company.isActive
  ) {
    return null;
  }

  /*
   * Make sure user still belongs
   * to this company.
   */

  const companyUser =
    await prisma.companyUser.findUnique({
      where: {
        userId_companyId: {
          userId: session.userId,
          companyId: company.id,
        },
      },
      select: {
        role: true,
        isActive: true,
      },
    });

  if (
    !companyUser ||
    !companyUser.isActive
  ) {
    return null;
  }

  return {
    ...session,

    company,

    companyUser,
  };
}

/*
|--------------------------------------------------------------------------
| Require company session
|--------------------------------------------------------------------------
|
| This is used by company dashboard
| and company pages.
|
*/


export async function requireSession() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login?reason=session_expired");
  }

  return session;
}


export async function requireCompanySession() {
  const session =
    await getCurrentCompanySession();

  if (!session) {
    redirect(
      "/login?reason=company_session_required"
    );
  }

  return session;
}

/*
|--------------------------------------------------------------------------
| Require specific company
|--------------------------------------------------------------------------
|
| This protects against:
|
| /company/abc/dashboard
|
| while the session belongs to:
|
| company = xyz
|
|--------------------------------------------------------------------------
*/

export async function requireCompany(
  companyId: string
) {
  const session =
    await requireCompanySession();

  if (
    session.companyId !==
    companyId
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return session;
}

/*
|--------------------------------------------------------------------------
| Require company by slug
|--------------------------------------------------------------------------
|
| This is especially useful for:
|
| /company/[slug]/dashboard
|
|--------------------------------------------------------------------------
*/

export async function requireCompanyBySlug(
  slug: string
) {
  const session =
    await requireCompanySession();

  if (
    session.company.slug !==
    slug
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return session;
}

/*
|--------------------------------------------------------------------------
| Require company role
|--------------------------------------------------------------------------
|
| Example:
|
| requireCompanyRole([
|   "ADMIN",
|   "MANAGER",
| ]);
|
|--------------------------------------------------------------------------
*/

export async function requireCompanyRole(
  allowedRoles: Role[]
) {
  const session =
    await requireCompanySession();

  if (
    !allowedRoles.includes(
      session.companyUser.role as Role
    )
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return session;
}

/*
|--------------------------------------------------------------------------
| Require company + specific role
|--------------------------------------------------------------------------
|
| This is the strongest helper.
|
| It checks:
|
| 1. User authenticated
| 2. Application session valid
| 3. Company session exists
| 4. Correct company
| 5. User belongs to company
| 6. Company active
| 7. User company membership active
| 8. Correct role
|--------------------------------------------------------------------------
*/

export async function requireCompanyAccess(
  companyId: string,
  allowedRoles?: Role[]
) {
  const session =
    await requireCompany(
      companyId
    );

  if (
    allowedRoles &&
    !allowedRoles.includes(
      session.companyUser.role as Role
    )
  ) {
    redirect(
      "/unauthorized"
    );
  }

  return session;
}