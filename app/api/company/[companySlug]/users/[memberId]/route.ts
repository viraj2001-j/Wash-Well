import { NextRequest, NextResponse } from "next/server";
import {
  getCompanyUserById,
  updateCompanyUser,
  deleteCompanyUser,
} from "@/lib/company-users/service";

// ============================================================
// COMPANY MEMBERS - START
// Responsibility: HTTP route handler for individual company member operations
// ============================================================

export async function GET(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      memberId: string;
    }>;
  }
) {
  try {
    const { companySlug, memberId } = await params;
    const member = await getCompanyUserById(companySlug, memberId);

    return NextResponse.json({
      success: true,
      user: member.user,
      member,
      companyUser: member,
    });
  } catch (error) {
    console.error("Fetch single company user error:", error);
    const message = error instanceof Error ? error.message : "Unable to load user details.";
    const status = message.includes("COMPANY_USER_NOT_FOUND") ? 404 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}

async function handleUpdate(
  request: NextRequest,
  params: Promise<{ companySlug: string; memberId: string }>
) {
  try {
    const { companySlug, memberId } = await params;
    const body = await request.json();

    const result = await updateCompanyUser(companySlug, memberId, body);

    return NextResponse.json({
      success: true,
      user: result.user,
      member: result.member,
      companyUser: result.member,
      message: "User updated successfully.",
    });
  } catch (error) {
    console.error("Update company user error:", error);
    const message = error instanceof Error ? error.message : "Unable to update user.";
    const status =
      message.includes("COMPANY_USER_NOT_FOUND")
        ? 404
        : message.includes("SUPERADMIN")
        ? 403
        : message.includes("already uses")
        ? 409
        : 400;

    return NextResponse.json({ error: message }, { status });
  }
}

export async function PATCH(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      memberId: string;
    }>;
  }
) {
  return handleUpdate(request, params);
}

export async function PUT(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      memberId: string;
    }>;
  }
) {
  return handleUpdate(request, params);
}

export async function DELETE(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      companySlug: string;
      memberId: string;
    }>;
  }
) {
  try {
    const { companySlug, memberId } = await params;
    await deleteCompanyUser(companySlug, memberId);

    return NextResponse.json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete company user error:", error);
    const message = error instanceof Error ? error.message : "Unable to delete user.";
    const status = message.includes("COMPANY_USER_NOT_FOUND") ? 404 : 400;

    return NextResponse.json({ error: message }, { status });
  }
}

// ============================================================
// COMPANY MEMBERS - END
// ============================================================