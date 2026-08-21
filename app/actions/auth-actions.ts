"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getAppSession, revokeAppSession } from "@/lib/auth/session";
import prisma from "@/lib/db";

export async function logout(hintCompanySlug?: string) {
  const session = await getAppSession();

  let targetRedirectUrl = "/login"; // Default for SUPERADMIN or unidentifiable sessions

  if (session?.user) {
    const isSuperAdmin = session.user.role === "SUPERADMIN";

    if (!isSuperAdmin) {
      let slug = hintCompanySlug || session.company?.slug;

      if (!slug && session.user.id) {
        const companyUser = await prisma.companyUser.findFirst({
          where: {
            userId: session.user.id,
            isActive: true,
          },
          select: {
            company: {
              select: {
                slug: true,
              },
            },
          },
        });
        slug = companyUser?.company?.slug;
      }

      if (slug) {
        targetRedirectUrl = `/c/${encodeURIComponent(slug)}/login`;
      }
    }
  } else if (hintCompanySlug) {
    targetRedirectUrl = `/c/${encodeURIComponent(hintCompanySlug)}/login`;
  }

  const supabase = await createClient();
  await revokeAppSession();
  await supabase.auth.signOut();
  redirect(targetRedirectUrl);
}