// // export type CompanyType = {
// //   id: string;
// //   name: string;
// //   code: string;
// //   description?: string | null;
// // };

// // export type CompanyUser = {
// //   id: string;
// //   role: string;
// //   isActive: boolean;
// //   createdAt: string;
// //   user: {
// //     id: string;
// //     name: string | null;
// //     email: string;
// //   };
// // };

// // export type Company = {
// //   id: string;
// //   name: string;
// //   code: string;
// //   logo: string | null;
// //   email: string | null;
// //   phone: string | null;
// //   city: string | null;
// //   country: string;
// //   isActive: boolean;
// //   createdAt: string;

// //   type: CompanyType;

// //   _count: {
// //     users: number;
// //   };
// // };

// // export type CompanyDetails = Company & {
// //   address: string | null;

// //   users: CompanyUser[];
// // };

// // export type CompanyStats = {
// //   total: number;
// //   active: number;
// //   inactive: number;
// // };

// // export type ToastType = "success" | "error";

// // export type ToastState = {
// //   type: ToastType;
// //   message: string;
// // } | null;


// export type CompanyType = {
//   id: string;
//   name: string;
//   code: string;
//   description: string | null;
//   isActive: boolean;
// };

// export type CompanyUser = {
//   id: string;
//   role: string;
//   isActive: boolean;
//   createdAt: string | Date;

//   user: {
//     id: string;
//     name: string | null;
//     email: string;
//     role?: string;
//   } | null;
// };

// export type Company = {
//   id: string;
//   name: string;
//   code: string;
//   slug: string;

//   logo: string | null;
//   email: string | null;
//   phone: string | null;
//   address: string | null;
//   city: string | null;
//   country: string;

//   isActive: boolean;

//   type: {
//     id: string;
//     name: string;
//     code: string;
//   };

//   createdAt: string | Date;
//   updatedAt: string | Date;

//   _count?: {
//     users: number;
//   };
// };

// export type CompanyDetails = Company & {
//   type: {
//     id: string;
//     name: string;
//     code: string;
//     description: string | null;
//   };

//   users: CompanyUser[];
// };

// export type CompanyStats = {
//   total: number;
//   active: number;
//   inactive: number;
// };

// export type ToastType = "success" | "error";

// export type ToastState = {
//   type: ToastType;
//   message: string;
// } | null;

// export type AddAdminForm = {
//   name: string;
//   email: string;
//   password: string;
// };

// export type CreatedAdmin = {
//   id: string;
//   name: string | null;
//   email: string;
//   role: string;
//   isActive: boolean;
//   mustChangePassword: boolean;
// };

// export type CreateAdminResponse = {
//   success: boolean;
//   message: string;
//   admin?: CreatedAdmin;
//   company?: {
//     id: string;
//     name: string;
//     code: string;
//   };
// };



// ============================================================
// COMPANY TYPE
// ============================================================

export type CompanyType = {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
};

// ============================================================
// COMPANY USER
// ============================================================

export type CompanyUser = {
  id: string;
  userId?: string;
  role: string;
  isActive: boolean;
  createdAt: string | Date;

  user: {
    id: string;
    name: string | null;
    email: string;
    mustChangePassword?: boolean;
  } | null;
};

// ============================================================
// COMPANY
// ============================================================

export type Company = {
  id: string;

  name: string;
  code: string;
  slug: string;

  logo: string | null;

  email: string | null;
  phone: string | null;

  address: string | null;
  city: string | null;
  country: string;

  isActive: boolean;

  type: {
    id: string;
    name: string;
    code: string;
  };

  createdAt: string | Date;
  updatedAt: string | Date;

  // Required because your API returns _count
  _count: {
    users: number;
  };
};

// ============================================================
// COMPANY DETAILS
// ============================================================

export type CompanyDetails = Company & {
  type: {
    id: string;
    name: string;
    code: string;
    description: string | null;
  };

  users: CompanyUser[];
};

// ============================================================
// COMPANY STATISTICS
// ============================================================

export type CompanyStats = {
  total: number;
  active: number;
  inactive: number;
};

// ============================================================
// TOAST
// ============================================================

export type ToastType = "success" | "error";

export type ToastState = {
  type: ToastType;
  message: string;
} | null;

// ============================================================
// ADD ADMIN FORM
// ============================================================

export type AddAdminForm = {
  name: string;
  email: string;
  password: string;
};

// ============================================================
// CREATE COMPANY FORM
// ============================================================

export type CreateCompanyForm = {
  name: string;
  code: string;
  typeId: string;

  slug?: string;

  logo?: string;

  email?: string;
  phone?: string;

  address?: string;
  city?: string;
  country?: string;
};

// ============================================================
// UPDATE COMPANY FORM
// ============================================================

export type UpdateCompanyForm = {
  name: string;
  code: string;
  typeId: string;

  email: string;
  phone: string;

  address: string;
  city: string;
  country: string;

  isActive: boolean;
};

// ============================================================
// COMPANY ADMIN RESULT
// ============================================================

export type CreatedAdmin = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
};

// ============================================================
// CREATE ADMIN API RESPONSE
// ============================================================

export type CreateAdminResponse = {
  success: boolean;

  message?: string;

  admin?: CreatedAdmin;

  company?: {
    id: string;
    name: string;
    code: string;
  };

  temporaryPassword?: string;

  error?: string;
};