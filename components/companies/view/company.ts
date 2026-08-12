export type CompanyType = {
  id: string;
  name: string;
  code: string;
  description?: string | null;
};

export type Company = {
  id: string;
  name: string;
  code: string;
  logo: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  country: string;
  isActive: boolean;
  createdAt: string;

  type: CompanyType;

  _count: {
    users: number;
  };
};

export type CompanyUser = {
  id: string;
  role: string;
  isActive: boolean;
  createdAt: string;

  user: {
    id: string;
    name: string | null;
    email: string;
  };
};

export type CompanyDetails = Company & {
  address: string | null;

  type: CompanyType & {
    description?: string | null;
  };

  users: CompanyUser[];
};

export type CompanyStats = {
  total: number;
  active: number;
  inactive: number;
};

export type ToastType = "success" | "error";