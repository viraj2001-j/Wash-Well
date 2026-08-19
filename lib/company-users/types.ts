// ============================================================
// COMPANY MEMBERS - START
// Responsibility: Types definition for company user management service layer
// ============================================================

export type CreateCompanyUserInput = {
  name: string;
  username: string;
  employeeId?: string | null;
  email: string;
  phone: string;
  profilePhoto?: string | null;
  dob?: string | Date | null;
  role: string;
  startDate?: string | Date | null;
  temporaryPassword: string;
  mustChangePassword?: boolean;

  // Sales Rep fields
  nationalId?: string | null;
  workPhone?: string | null;
  salary?: number | null;
  commissionRate?: number | null;
  commissionType?: string | null;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  province?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankAccountType?: string | null;
  bankName?: string | null;
  bankBranch?: string | null;
  ifscCode?: string | null;
  swiftCode?: string | null;
  notes?: string | null;
  termsAccepted?: boolean;

  customerTagIds?: string[];
  routeIds?: string[];
};

export type UpdateCompanyUserInput = {
  name?: string;
  username?: string;
  employeeId?: string | null;
  email?: string;
  phone?: string;
  profilePhoto?: string | null;
  dob?: string | Date | null;
  role?: string;
  startDate?: string | Date | null;
  isActive?: boolean;
  userIsActive?: boolean;
  mustChangePassword?: boolean;
  password?: string;

  nationalId?: string | null;
  workPhone?: string | null;
  salary?: number | null;
  commissionRate?: number | null;
  commissionType?: string | null;
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  province?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  bankAccountName?: string | null;
  bankAccountNumber?: string | null;
  bankAccountType?: string | null;
  bankName?: string | null;
  bankBranch?: string | null;
  ifscCode?: string | null;
  swiftCode?: string | null;
  notes?: string | null;
  termsAccepted?: boolean;

  customerTagIds?: string[];
  routeIds?: string[];
};

export type CompanyUserFilter = {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  status?: string;
};

// ============================================================
// COMPANY MEMBERS - END
// ============================================================
