import { NextResponse } from "next/server";

export type ErrorCode =
  | "VALIDATION_ERROR"
  | "AUTHENTICATION_ERROR"
  | "AUTHORIZATION_ERROR"
  | "NOT_FOUND"
  | "CONFLICT"
  | "DATABASE_ERROR"
  | "INTERNAL_SERVER_ERROR"
  | "NETWORK_ERROR";

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(
    code: ErrorCode,
    message: string,
    statusCode: number = 400,
    details?: unknown
  ) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }

  static validation(message: string = "Invalid request payload", details?: unknown) {
    return new AppError("VALIDATION_ERROR", message, 400, details);
  }

  static unauthenticated(message: string = "Authentication required") {
    return new AppError("AUTHENTICATION_ERROR", message, 401);
  }

  static forbidden(message: string = "Access denied") {
    return new AppError("AUTHORIZATION_ERROR", message, 403);
  }

  static notFound(message: string = "Resource not found") {
    return new AppError("NOT_FOUND", message, 404);
  }

  static conflict(message: string = "Resource already exists") {
    return new AppError("CONFLICT", message, 409);
  }

  static database(message: string = "A database error occurred") {
    return new AppError("DATABASE_ERROR", message, 500);
  }

  static internal(message: string = "An unexpected server error occurred") {
    return new AppError("INTERNAL_SERVER_ERROR", message, 500);
  }
}

function generateErrorId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "ERR-";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface StandardErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    errorId: string;
    details?: unknown;
  };
}

/**
 * Converts any caught server error into a standardized JSON response with an error ID.
 */
export function handleApiError(error: unknown): NextResponse<StandardErrorResponse> {
  const errorId = generateErrorId();

  if (error instanceof AppError) {
    if (error.statusCode >= 500) {
      console.error(`[${errorId}] AppError (${error.code}):`, error);
    }
    return NextResponse.json(
      {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          errorId,
          details: error.details,
        },
      },
      { status: error.statusCode }
    );
  }

  // Handle Prisma unique constraint errors safely
  if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONFLICT",
          message: "A record with this unique attribute already exists.",
          errorId,
        },
      },
      { status: 409 }
    );
  }

  console.error(`[${errorId}] Unhandled Server Error:`, error);

  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred. Please try again later.",
        errorId,
      },
    },
    { status: 500 }
  );
}
