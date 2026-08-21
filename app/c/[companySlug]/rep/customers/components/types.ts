export type Customer = {
  id: string;
  code: string;
  name: string;
  ownerName?: string | null;
  businessType?: string | null;
  customerTypes?: string[];
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  city?: string | null;
  isActive: boolean;
  creditLimit?: number | null;
  creditPeriodDays?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  photos?: string[];
  notes?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  routeId?: string | null;
  routeCustomers?: Array<{
    id?: string;
    routeId?: string;
    customerId?: string;
    route?: {
      id: string;
      code: string;
      name: string;
      area?: string | null;
      primaryRep?: {
        id: string;
        name: string | null;
        email: string;
        phone?: string | null;
      } | null;
    };
  }>;
};

export type RouteOption = {
  id: string;
  code: string;
  name: string;
  area?: string | null;
  district?: string | null;
};

export type CustomerStatsData = {
  totalShops: number;
  activeShops: number;
  inactiveShops: number;
  totalRoutesCount: number;
};
