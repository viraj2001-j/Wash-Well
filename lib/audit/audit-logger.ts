import prisma from "@/lib/db";
import type { Prisma } from "../../app/generated/prisma/client";

export type AuditActionType =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "LOGIN_FAILED"
  | "PASSWORD_CHANGED"
  | "PASSWORD_RESET"
  | "PASSWORD_RESET_REQUESTED"
  | "USER_ACTIVATED"
  | "USER_DEACTIVATED"
  | "COMPANY_ACTIVATED"
  | "COMPANY_DEACTIVATED"
  | "IMPERSONATION_STARTED"
  | "IMPERSONATION_ENDED";

export interface RecordAuditParams {
  actorUserId?: string | null;
  companyId?: string | null;
  action: AuditActionType;
  entity: string;
  entityId?: string | null;
  description: string;
  oldData?: unknown;
  newData?: unknown;
  metadata?: unknown;
  ipAddress?: string | null;
  userAgent?: string | null;
}

const SENSITIVE_KEYS = [
  "password",
  "passwordhash",
  "token",
  "secret",
  "cookie",
  "authorization",
  "session",
  "key",
  "creditcard",
];

function sanitizeValue(value: unknown): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const sanitized: Record<string, unknown> = {};

    for (const key of Object.keys(obj)) {
      const lowerKey = key.toLowerCase();
      if (SENSITIVE_KEYS.some((sensitive) => lowerKey.includes(sensitive))) {
        sanitized[key] = "[REDACTED]";
      } else {
        sanitized[key] = sanitizeValue(obj[key]);
      }
    }

    return sanitized;
  }

  return String(value);
}

/**
 * Record an append-only audit entry.
 */
export async function recordAuditLog(params: RecordAuditParams) {
  try {
    const sanitizedOld = params.oldData ? (sanitizeValue(params.oldData) as Prisma.InputJsonValue) : undefined;
    const sanitizedNew = params.newData ? (sanitizeValue(params.newData) as Prisma.InputJsonValue) : undefined;
    const sanitizedMeta = params.metadata ? (sanitizeValue(params.metadata) as Prisma.InputJsonValue) : undefined;

    return await prisma.auditLog.create({
      data: {
        actorUserId: params.actorUserId || null,
        companyId: params.companyId || null,
        action: params.action,
        entity: params.entity,
        entityId: params.entityId || null,
        description: params.description,
        oldData: sanitizedOld,
        newData: sanitizedNew,
        metadata: sanitizedMeta,
        ipAddress: params.ipAddress || null,
        userAgent: params.userAgent || null,
      },
    });
  } catch (error) {
    // Log audit creation failures to console without swallowing error in dev
    console.error("Failed to write audit log entry:", error);
  }
}

export interface GetAuditLogFilter {
  companyId?: string | null;
  actorUserId?: string;
  action?: AuditActionType;
  entity?: string;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
  offset?: number;
}

/**
 * Query audit logs enforcing optional tenant boundaries.
 */
export async function getAuditLogs(filter: GetAuditLogFilter) {
  const where: Prisma.AuditLogWhereInput = {};

  if (filter.companyId !== undefined) {
    where.companyId = filter.companyId;
  }

  if (filter.actorUserId) {
    where.actorUserId = filter.actorUserId;
  }

  if (filter.action) {
    where.action = filter.action;
  }

  if (filter.entity) {
    where.entity = filter.entity;
  }

  if (filter.startDate || filter.endDate) {
    where.createdAt = {};
    if (filter.startDate) where.createdAt.gte = filter.startDate;
    if (filter.endDate) where.createdAt.lte = filter.endDate;
  }

  const limit = Math.min(filter.limit || 50, 200);
  const offset = filter.offset || 0;

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
      include: {
        actorUser: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    logs,
    total,
    limit,
    offset,
  };
}
