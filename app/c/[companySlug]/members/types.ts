// ============================================================
// COMPANY USER CREATION - START
// Full company user details + company isolation
// ============================================================

export type MemberUser = {
  id: string;
  email: string;
  name: string | null;
  username: string | null;
  employeeId: string | null;
  phone: string | null;
  profilePhoto: string | null;
  startDate: Date | string | null;
  dob: Date | string | null;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
};

export type Member = {
  id: string;
  userId: string;
  companyId: string;
  role: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  user: MemberUser;
};

import type { CreateCompanyUserInput } from "@/lib/company-users/types";

export type CreateMemberInput = CreateCompanyUserInput;

export type EditMemberInput = {
  name?: string;
  username?: string;
  employeeId?: string;
  email?: string;
  phone?: string;
  profilePhoto?: string;
  dob?: string;
  role?: string;
  startDate?: string;
  isActive?: boolean;
  password?: string;
};

export type MembersPageProps = {
  companySlug: string;
  companyName: string;
  members: Member[];
  currentPage: number;
  totalPages: number;
  totalMembers: number;
  pageSize: number;
  availableRoles: string[];
};

// ============================================================
// COMPANY USER CREATION - END
// ============================================================
