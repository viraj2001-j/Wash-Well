// //enforce one active application session per user.

// import { randomBytes } from "crypto";
// import { cookies } from "next/headers";

// import prisma from "@/lib/db";

// const SESSION_COOKIE_NAME = "washwell_session";

// const SESSION_DURATION_DAYS = 7;

// function generateSessionId() {
//   return randomBytes(32).toString("hex");
// }


// export async function createAppSession(
//   userId: string,
//   companyId: string | null = null
// ) {
//   const sessionId = generateSessionId();

//   /*
//    * Only ONE active application session
//    * is allowed for a user.
//    *
//    * companyId:
//    * null = global session
//    * value = company session
//    */
//   await prisma.$transaction([
//     prisma.userSession.updateMany({
//       where: {
//         userId,
//         revokedAt: null,
//       },
//       data: {
//         revokedAt: new Date(),
//       },
//     }),

//     prisma.userSession.create({
//       data: {
//         userId,
//         companyId,
//         sessionId,
//       },
//     }),
//   ]);

//   const cookieStore = await cookies();

//   cookieStore.set(
//     SESSION_COOKIE_NAME,
//     sessionId,
//     {
//       httpOnly: true,
//       secure:
//         process.env.NODE_ENV === "production",
//       sameSite: "lax",
//       path: "/",
//       maxAge:
//         SESSION_DURATION_DAYS *
//         24 *
//         60 *
//         60,
//     }
//   );

//   return sessionId;
// }
// // export async function createAppSession(userId: string) {
// //   const sessionId = generateSessionId();

// //   /*
// //    * Only ONE active application session
// //    * is allowed for a user.
// //    */
// //   await prisma.$transaction([
// //     prisma.userSession.updateMany({
// //       where: {
// //         userId,
// //         revokedAt: null,
// //       },
// //       data: {
// //         revokedAt: new Date(),
// //       },
// //     }),

// //     prisma.userSession.create({
// //       data: {
// //         userId,
// //         sessionId,
// //       },
// //     }),
// //   ]);

// //   const cookieStore = await cookies();

// //   cookieStore.set(
// //     SESSION_COOKIE_NAME,
// //     sessionId,
// //     {
// //       httpOnly: true,
// //       secure:
// //         process.env.NODE_ENV === "production",
// //       sameSite: "lax",
// //       path: "/",
// //       maxAge:
// //         SESSION_DURATION_DAYS *
// //         24 *
// //         60 *
// //         60,
// //     }
// //   );

// //   return sessionId;
// // }

// /**
//  * Validate the current application session.
//  */


// export async function getAppSession() {
//   const cookieStore = await cookies();

//   const sessionId =
//     cookieStore.get(
//       SESSION_COOKIE_NAME
//     )?.value;

//   if (!sessionId) {
//     return null;
//   }

//   const session =
//     await prisma.userSession.findUnique({
//       where: {
//         sessionId,
//       },

//       include: {
//         user: true,
//         company: true,
//       },
//     });

//   if (!session) {
//     return null;
//   }

//   /*
//    * Session was revoked.
//    */
//   if (session.revokedAt) {
//     return null;
//   }

//   /*
//    * Check expiration.
//    */
//   const expiresAt = new Date(
//     session.createdAt.getTime() +
//       SESSION_DURATION_DAYS *
//         24 *
//         60 *
//         60 *
//         1000
//   );

//   if (expiresAt < new Date()) {
//     await prisma.userSession.update({
//       where: {
//         id: session.id,
//       },

//       data: {
//         revokedAt: new Date(),
//       },
//     });

//     return null;
//   }

//   /*
//    * User account must still be active.
//    */
//   if (!session.user.isActive) {
//     return null;
//   }

//   /*
//    * If this is a company session,
//    * the company must also be active.
//    */
//   if (
//     session.companyId &&
//     (!session.company ||
//       !session.company.isActive)
//   ) {
//     return null;
//   }

//   /*
//    * Update activity.
//    */
//   await prisma.userSession.update({
//     where: {
//       id: session.id,
//     },

//     data: {
//       lastSeenAt: new Date(),
//     },
//   });

//   return session;
// }


// // export async function getAppSession() {
// //   const cookieStore = await cookies();

// //   const sessionId =
// //     cookieStore.get(
// //       SESSION_COOKIE_NAME
// //     )?.value;

// //   if (!sessionId) {
// //     return null;
// //   }

// //   const session =
// //     await prisma.userSession.findUnique({
// //       where: {
// //         sessionId,
// //       },
// //       include: {
// //         user: true,
// //       },
// //     });

// //   if (!session) {
// //     return null;
// //   }

// //   /*
// //    * Session was revoked.
// //    */
// //   if (session.revokedAt) {
// //     return null;
// //   }

// //   /*
// //    * Check expiration.
// //    */
// //   const expiresAt = new Date(
// //     session.createdAt.getTime() +
// //       SESSION_DURATION_DAYS *
// //         24 *
// //         60 *
// //         60 *
// //         1000
// //   );

// //   if (expiresAt < new Date()) {
// //     await prisma.userSession.update({
// //       where: {
// //         id: session.id,
// //       },
// //       data: {
// //         revokedAt: new Date(),
// //       },
// //     });

// //     return null;
// //   }

// //   /*
// //    * User account must still be active.
// //    */
// //   if (!session.user.isActive) {
// //     return null;
// //   }

// //   /*
// //    * Update activity.
// //    */
// //   await prisma.userSession.update({
// //     where: {
// //       id: session.id,
// //     },
// //     data: {
// //       lastSeenAt: new Date(),
// //     },
// //   });

// //   return session;
// // }

// /**
//  * Revoke current application session.
//  */
// export async function revokeAppSession() {
//   const cookieStore = await cookies();

//   const sessionId =
//     cookieStore.get(
//       SESSION_COOKIE_NAME
//     )?.value;

//   if (sessionId) {
//     await prisma.userSession.updateMany({
//       where: {
//         sessionId,
//         revokedAt: null,
//       },
//       data: {
//         revokedAt: new Date(),
//       },
//     });
//   }

//   cookieStore.delete(
//     SESSION_COOKIE_NAME
//   );
// }



// lib/auth/session.ts

// Enforce one active application session per user.

import { randomBytes } from "crypto";
import { cookies } from "next/headers";

import prisma from "@/lib/db";

const SESSION_COOKIE_NAME = "washwell_session";

const SESSION_DURATION_DAYS = 7;

/**
 * Generate a cryptographically secure session ID.
 */
function generateSessionId() {
  return randomBytes(32).toString("hex");
}

/**
 * Create an application session.
 *
 * companyId:
 *
 * null
 * = Global/Super Admin session
 *
 * company ID
 * = Company dashboard session
 *
 * Only ONE active application session is allowed
 * for a user at any given time.
 */
export async function createAppSession(
  userId: string,
  companyId: string | null = null
) {
  const sessionId = generateSessionId();

  await prisma.$transaction([
    /**
     * Revoke any existing application sessions.
     *
     * This means logging into a new place/session
     * automatically invalidates the previous application
     * session.
     */
    prisma.userSession.updateMany({
      where: {
        userId,
        revokedAt: null,
      },

      data: {
        revokedAt: new Date(),
      },
    }),

    /**
     * Create the new session.
     */
    prisma.userSession.create({
      data: {
        userId,
        companyId,
        sessionId,
      },
    }),
  ]);

  /**
   * Store the application session ID
   * in an HTTP-only cookie.
   */
  const cookieStore = await cookies();

  cookieStore.set(
    SESSION_COOKIE_NAME,
    sessionId,
    {
      httpOnly: true,

      secure:
        process.env.NODE_ENV === "production",

      sameSite: "lax",

      path: "/",

      maxAge:
        SESSION_DURATION_DAYS *
        24 *
        60 *
        60,
    }
  );

  return sessionId;
}

/**
 * Validate the current application session.
 *
 * Returns:
 *
 * {
 *   ...session,
 *   user,
 *   company
 * }
 *
 * company will be null for a global session.
 */
export async function getAppSession() {
  const cookieStore = await cookies();

  const sessionId =
    cookieStore.get(
      SESSION_COOKIE_NAME
    )?.value;

  if (!sessionId) {
    return null;
  }

  /**
   * Load session + user + company.
   */
  const session =
    await prisma.userSession.findUnique({
      where: {
        sessionId,
      },

      include: {
        user: true,
        company: true,
      },
    });

  if (!session) {
    return null;
  }

  /**
   * Session revoked.
   */
  if (session.revokedAt) {
    return null;
  }

  /**
   * Check expiration.
   */
  const expiresAt = new Date(
    session.createdAt.getTime() +
      SESSION_DURATION_DAYS *
        24 *
        60 *
        60 *
        1000
  );

  if (expiresAt < new Date()) {
    await prisma.userSession.update({
      where: {
        id: session.id,
      },

      data: {
        revokedAt: new Date(),
      },
    });

    return null;
  }

  /**
   * User account must be active.
   */
  if (!session.user.isActive) {
    return null;
  }

  /**
   * If this is a company session,
   * the company must exist and be active.
   */
  if (session.companyId) {
    if (!session.company) {
      return null;
    }

    if (!session.company.isActive) {
      return null;
    }
  }

  /**
   * Update activity timestamp.
   */
  await prisma.userSession.update({
    where: {
      id: session.id,
    },

    data: {
      lastSeenAt: new Date(),
    },
  });

  return session;
}

/**
 * Get the current company ID from the
 * active application session.
 *
 * Returns:
 *
 * null
 * = global session
 *
 * string
 * = company session
 */
export async function getCurrentCompanyId() {
  const session = await getAppSession();

  if (!session) {
    return null;
  }

  return session.companyId;
}

/**
 * Check whether the current session
 * is a global session.
 */
export async function isGlobalSession() {
  const session = await getAppSession();

  if (!session) {
    return false;
  }

  return session.companyId === null;
}

/**
 * Check whether the current session
 * is a company session.
 */
export async function isCompanySession() {
  const session = await getAppSession();

  if (!session) {
    return false;
  }

  return session.companyId !== null;
}

/**
 * Revoke the current application session.
 */
export async function revokeAppSession() {
  const cookieStore = await cookies();

  const sessionId =
    cookieStore.get(
      SESSION_COOKIE_NAME
    )?.value;

  if (sessionId) {
    await prisma.userSession.updateMany({
      where: {
        sessionId,
        revokedAt: null,
      },

      data: {
        revokedAt: new Date(),
      },
    });
  }

  cookieStore.delete(
    SESSION_COOKIE_NAME
  );
}