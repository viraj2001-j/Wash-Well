export interface ProcessItem {
  id: number;
  companyId?: string | null;
  processName: string;
  category: string;
  description: string;
  suggestedPrice: number;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface ServiceItem {
  id: number;
  companyId?: string | null;
  serviceName: string;
  garmentType: string;
  includes: string;
  suggestedPrice: string;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export type ActiveTab = "processes" | "services";

export interface LaundryStatsData {
  totalProcesses: number;
  totalServices: number;
  totalCategories: number;
  totalGarments: number;
}
