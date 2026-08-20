import { OrderStatus, Role } from "@/app/generated/prisma/client";

export const ORDER_WORKFLOW_STAGES: Record<
  OrderStatus,
  { label: string; description: string; nextStates: OrderStatus[] }
> = {
  [OrderStatus.PENDING]: {
    label: "Order Created / Pending Pickup",
    description: "Order taken by Representative, awaiting driver pickup or laundry receiving.",
    nextStates: [OrderStatus.ACCEPT, OrderStatus.CANCELLED],
  },
  [OrderStatus.ACCEPT]: {
    label: "Collected & Received by Laundry",
    description: "Physical items collected and received by laundry team.",
    nextStates: [OrderStatus.PROCESSING, OrderStatus.CANCELLED],
  },
  [OrderStatus.PROCESSING]: {
    label: "Processing (Washing / Ironing)",
    description: "Laundry processing is currently active.",
    nextStates: [OrderStatus.READY, OrderStatus.CANCELLED],
  },
  [OrderStatus.READY]: {
    label: "Ready for Return / Delivery",
    description: "Processing complete and quality checked. Ready for driver delivery.",
    nextStates: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  },
  [OrderStatus.COMPLETED]: {
    label: "Delivered & Completed",
    description: "Order delivered to customer and transaction finalized.",
    nextStates: [],
  },
  [OrderStatus.CANCELLED]: {
    label: "Cancelled",
    description: "Order has been cancelled.",
    nextStates: [],
  },
};

export function canUserTransitionOrderStatus(
  userRole: Role,
  currentStatus: OrderStatus,
  newStatus: OrderStatus
): boolean {
  if (userRole === Role.SUPERADMIN || userRole === Role.ADMIN || userRole === Role.MANAGER) {
    return true;
  }

  const stage = ORDER_WORKFLOW_STAGES[currentStatus];
  if (!stage) return false;

  if (!stage.nextStates.includes(newStatus)) {
    return false;
  }

  if (userRole === Role.REP) {
    return currentStatus === OrderStatus.PENDING && (newStatus === OrderStatus.ACCEPT || newStatus === OrderStatus.CANCELLED);
  }

  if (userRole === Role.DRIVER) {
    return (
      (currentStatus === OrderStatus.PENDING && newStatus === OrderStatus.ACCEPT) ||
      (currentStatus === OrderStatus.READY && newStatus === OrderStatus.COMPLETED)
    );
  }

  if (userRole === Role.STAFF || userRole === Role.INVENTORY || userRole === Role.CASHIER) {
    return (
      (currentStatus === OrderStatus.ACCEPT && newStatus === OrderStatus.PROCESSING) ||
      (currentStatus === OrderStatus.PROCESSING && newStatus === OrderStatus.READY)
    );
  }

  return false;
}
