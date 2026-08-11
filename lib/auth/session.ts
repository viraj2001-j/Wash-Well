//enforce one active application session per user.

import { randomBytes } from "crypto";
import { cookies } from "next/headers";

import prisma from "@/lib/db";

const SESSION_COOKIE_NAME = "washwell_session";

const SESSION_DURATION_DAYS = 7;

function generateSessionId() {
  return randomBytes(32).toString("hex");
}

export async function createAppSession(userId: string) {
  const sessionId = generateSessionId();

  /*
   * Only ONE active application session
   * is allowed for a user.
   */
  await prisma.$transaction([
    prisma.userSession.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    }),

    prisma.userSession.create({
      data: {
        userId,
        sessionId,
      },
    }),
  ]);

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

  const session =
    await prisma.userSession.findUnique({
      where: {
        sessionId,
      },
      include: {
        user: true,
      },
    });

  if (!session) {
    return null;
  }

  /*
   * Session was revoked.
   */
  if (session.revokedAt) {
    return null;
  }

  /*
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

  /*
   * User account must still be active.
   */
  if (!session.user.isActive) {
    return null;
  }

  /*
   * Update activity.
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
 * Revoke current application session.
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
