import { NextResponse } from "next/server";
import prisma from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const { name } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json(
        { success: false, error: "Business type name is required." },
        { status: 400 }
      );
    }

    const company = await prisma.company.findUnique({
      where: { slug: companySlug },
    });

    if (!company) {
      return NextResponse.json(
        { success: false, error: "Company not found." },
        { status: 404 }
      );
    }

    const businessType = await prisma.businessType.upsert({
      where: { companyId_name: { companyId: company.id, name: name.trim() } },
      update: {},
      create: {
        companyId: company.id,
        name: name.trim(),
      },
    });

    return NextResponse.json({ success: true, businessType });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}