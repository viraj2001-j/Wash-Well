import { NextRequest, NextResponse } from "next/server";
import {
  listCompanyUsers,
  createCompanyUser,
} from "@/lib/company-users/service";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: HTTP route handler for company user listing and creation
// ============================================================

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const { searchParams } = new URL(request.url);

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(100, Math.max(1, Number(searchParams.get("limit")) || 50));
    const search = searchParams.get("search") || undefined;
    const role = searchParams.get("role") || undefined;
    const status = searchParams.get("status") || undefined;

    const result = await listCompanyUsers(companySlug, { page, limit, search, role, status });

    return NextResponse.json({
      success: true,
      users: result.members,
      members: result.members,
      data: result.members,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
    });
  } catch (error) {
    console.error("Fetch company users error:", error);
    const message = error instanceof Error ? error.message : "Unable to load company users.";
    const status = message.includes("COMPANY_DISABLED") ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
    }>;
  }
) {
  try {
    const { companySlug } = await params;
    const body = await request.json();

    const result = await createCompanyUser(companySlug, body);

    return NextResponse.json(
      {
        success: true,
        user: result.user,
        member: result.member,
        companyUser: result.member,
        temporaryPassword: result.temporaryPassword,
        message: "Company user created successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create company user error:", error);
    const message = error instanceof Error ? error.message : "Unable to create user.";
    const status = message.includes("already exists") || message.includes("taken") ? 409 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================