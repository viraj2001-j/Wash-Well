export interface ProcessItem {
  id: number;
  processName: string;
  category: string;
  description: string;
  suggestedPrice: number;
}

export interface ServiceItem {
  id: number;
  serviceName: string;
  garmentType: string;
  includes: string;
  suggestedPrice: string;
}

export interface CustomerItem {
  id: string;
  code: string;
  name: string;
  phone?: string | null;
  city?: string | null;
}

export interface OrderItemRecord {
  id: string;
  quantity: number;
  unitPrice: number;
  subTotal: number;
  process?: ProcessItem | null;
  service?: ServiceItem | null;
}

export interface OrderRecord {
  id: string;
  companyId: string;
  customerId: string;
  userId: string;
  status: "PENDING" | "ACCEPT" | "PROCESSING" | "READY" | "COMPLETED" | "CANCELLED";
  totalAmount: number;
  notes?: string | null;
  createdAt: string | Date;
  customer?: CustomerItem | null;
  user?: {
    id: string;
    name?: string | null;
    email: string;
  } | null;
  items?: OrderItemRecord[];
}

export interface CartItem {
  uniqueKey: string;
  type: "process" | "service";
  id: number;
  name: string;
  subtitle: string;
  price: number;
  quantity: number;
}

export interface OrderStatsData {
  totalOrders: number;
  pendingOrders: number;
  processingOrders: number;
  readyOrders: number;
  completedOrders: number;
}
