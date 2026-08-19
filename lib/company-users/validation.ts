import { Role } from "@/app/generated/prisma/client";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Validation helpers for company users service layer
// ============================================================

export function validateCompanyUserRole(role: string): Role {
  const normalized = role.trim().toUpperCase();
  if (normalized === "SUPERADMIN") {
    throw new Error("Assigning SUPERADMIN role is not allowed.");
  }
  const validRoles = Object.values(Role).filter((r) => r !== Role.SUPERADMIN) as string[];
  if (!validRoles.includes(normalized)) {
    throw new Error("Invalid company user role.");
  }
  return normalized as Role;
}

export function validateEmail(email: string): string {
  const clean = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!clean || !emailRegex.test(clean)) {
    throw new Error("Please enter a valid email address.");
  }
  return clean;
}

export function validatePassword(password: string): string {
  const clean = password.trim();
  if (!clean || clean.length < 8) {
    throw new Error("Password must contain at least 8 characters.");
  }
  return clean;
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
