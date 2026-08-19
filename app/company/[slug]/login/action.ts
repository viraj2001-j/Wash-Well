"use server";

import { createClient } from "@/lib/supabase/server";
import prisma from "@/lib/db";
import { createAppSession } from "@/lib/auth/session";

export async function companyLogin(input: {
  slug: string;
  email: string;
  password: string;
}) {
  const slug = input.slug.trim().toLowerCase();
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  // ==========================================================
  // VALIDATION
  // ==========================================================

  if (!slug) {
    throw new Error("COMPANY_REQUIRED");
  }

  if (!email) {
    throw new Error("EMAIL_REQUIRED");
  }

  if (!password) {
    throw new Error("PASSWORD_REQUIRED");
  }

  // ==========================================================
  // FIND COMPANY
  // ==========================================================

  const company = await prisma.company.findUnique({
    where: {
      slug,
    },

    select: {
      id: true,
      name: true,
      slug: true,
      logo: true,
      isActive: true,
    },
  });

  if (!company) {
    throw new Error("COMPANY_NOT_FOUND");
  }

  // ==========================================================
  // COMPANY ACTIVE CHECK
  // ==========================================================

  if (!company.isActive) {
    throw new Error("COMPANY_INACTIVE");
  }

  // ==========================================================
  // SUPABASE LOGIN
  // ==========================================================

  const supabase = await createClient();

  const {
    data: { user: supabaseUser },
    error: authError,
  } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !supabaseUser) {
    throw new Error("INVALID_CREDENTIALS");
  }

  // ==========================================================
  // FIND APPLICATION USER
  // ==========================================================

  const user = await prisma.user.findUnique({
    where: {
      supabaseId: supabaseUser.id,
    },

    select: {
      id: true,
      supabaseId: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
    },
  });

  if (!user) {
    await supabase.auth.signOut();

    throw new Error(
      "APPLICATION_USER_NOT_FOUND"
    );
  }

  // ==========================================================
  // FIND COMPANY MEMBERSHIP
  // ==========================================================

  let companyUser =
    await prisma.companyUser.findUnique({
      where: {
        userId_companyId: {
          userId: user.id,
          companyId: company.id,
        },
      },

      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

  // ==========================================================
  // USER DOES NOT BELONG TO COMPANY
  // ==========================================================

  if (!companyUser) {
    await supabase.auth.signOut();

    throw new Error(
      "COMPANY_ACCESS_DENIED"
    );
  }

  // ==========================================================
  // AUTO-RECONCILE ACTIVE STATUS
  // ==========================================================

  if (!user.isActive && companyUser.isActive) {
    await prisma.user.update({
      where: { id: user.id },
      data: { isActive: true },
    });
    user.isActive = true;
  } else if (user.isActive && !companyUser.isActive) {
    await prisma.companyUser.update({
      where: { id: companyUser.id },
      data: { isActive: true },
    });
    companyUser.isActive = true;
  }

  if (!user.isActive) {
    await supabase.auth.signOut();
    throw new Error("ACCOUNT_DISABLED");
  }

  if (!companyUser.isActive) {
    await supabase.auth.signOut();
    throw new Error("COMPANY_ACCOUNT_DISABLED");
  }

  // ==========================================================
  // CREATE APPLICATION SESSION
  // ==========================================================

  await createAppSession(user.id);

  // ==========================================================
  // SUCCESS
  // ==========================================================

  return {
    success: true,

    company: {
      id: company.id,
      name: company.name,
      slug: company.slug,
      logo: company.logo,
    },

    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },

    role: companyUser.role,
  };
}