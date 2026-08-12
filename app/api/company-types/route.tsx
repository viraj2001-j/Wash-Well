import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const currentUser = await prisma.user.findUnique({
      where: {
        supabaseId: user.id,
      },
      select: {
        id: true,
        role: true,
        isActive: true,
      },
    });

    if (!currentUser || !currentUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User account not found or inactive",
        },
        { status: 403 }
      );
    }

    const companyTypes = await prisma.companyType.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
        code: true,
        description: true,
      },
    });

    return NextResponse.json({
      success: true,
      companyTypes,
    });
  } catch (error) {
    console.error("GET COMPANY TYPES ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load company types",
      },
      { status: 500 }
    );
  }
}