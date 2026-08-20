import prisma from "@/lib/db";

export interface WorkingDriverResult {
  workingDriverId: string | null;
  workingDriver: any | null;
  isBackupActive: boolean;
  substitutedPrimary: any | null;
  route: any | null;
  reason?: string;
}

export async function getWorkingDriverForRoute(
  routeId: string,
  date: Date = new Date()
): Promise<WorkingDriverResult> {
  const p = prisma as any;

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const route = await p.route.findUnique({
    where: { id: routeId },
    include: {
      primaryRep: true,
      backupRep: true,
    },
  });

  if (!route || route.status !== "ACTIVE") {
    return {
      workingDriverId: null,
      workingDriver: null,
      isBackupActive: false,
      substitutedPrimary: null,
      route: null,
      reason: "Route inactive or not found",
    };
  }

  // 1. Check start and end date validity
  if (route.startDate) {
    const sDate = new Date(route.startDate);
    sDate.setHours(0, 0, 0, 0);
    if (sDate > targetDate) {
      return {
        workingDriverId: null,
        workingDriver: null,
        isBackupActive: false,
        substitutedPrimary: null,
        route,
        reason: "Route assignment period has not started yet",
      };
    }
  }

  if (route.endDate) {
    const eDate = new Date(route.endDate);
    eDate.setHours(0, 0, 0, 0);
    if (eDate < targetDate) {
      return {
        workingDriverId: null,
        workingDriver: null,
        isBackupActive: false,
        substitutedPrimary: null,
        route,
        reason: "Route assignment period has expired",
      };
    }
  }

  // 2. Check scheduled working day
  const daysOfWeek = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayName = daysOfWeek[targetDate.getDay()];
  if (
    route.visitDays &&
    Array.isArray(route.visitDays) &&
    route.visitDays.length > 0 &&
    !route.visitDays.includes(currentDayName)
  ) {
    return {
      workingDriverId: null,
      workingDriver: null,
      isBackupActive: false,
      substitutedPrimary: null,
      route,
      reason: `Not a scheduled working day (${currentDayName}) for this route`,
    };
  }

  // 3. Check if Primary Driver is assigned & available for targetDate
  if (route.primaryRepId) {
    const unavailability = await p.driverDailyUnavailability.findFirst({
      where: {
        routeId: route.id,
        driverId: route.primaryRepId,
        date: targetDate,
      },
    });

    if (!unavailability) {
      // Primary driver is available and active today!
      return {
        workingDriverId: route.primaryRepId,
        workingDriver: route.primaryRep,
        isBackupActive: false,
        substitutedPrimary: null,
        route,
      };
    }
  }

  // 4. Primary driver is unavailable -> Check Backup driver for substitution today
  if (route.backupRepId) {
    return {
      workingDriverId: route.backupRepId,
      workingDriver: route.backupRep,
      isBackupActive: true,
      substitutedPrimary: route.primaryRep,
      route,
    };
  }

  return {
    workingDriverId: null,
    workingDriver: null,
    isBackupActive: false,
    substitutedPrimary: route.primaryRep,
    route,
    reason: "Primary driver is unavailable today and no backup driver is assigned",
  };
}
