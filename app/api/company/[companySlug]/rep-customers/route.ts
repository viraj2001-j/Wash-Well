import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export async function POST(
  req: Request,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const formData = await req.formData();

    const name = formData.get("name") as string;
    const ownerName = formData.get("ownerName") as string;
    const phone = formData.get("phone") as string;
    const businessType = formData.get("businessType") as string;
    
    let customerTypes: string[] = [];
    try {
      customerTypes = JSON.parse((formData.get("customerTypes") as string) || "[]");
    } catch {
      customerTypes = [];
    }

    const creditLimit = formData.get("creditLimit") ? Number(formData.get("creditLimit")) : 0;
    const creditPeriodDays = formData.get("creditPeriodDays") ? Number(formData.get("creditPeriodDays")) : 0;
    const latitude = formData.get("latitude") ? Number(formData.get("latitude")) : null;
    const longitude = formData.get("longitude") ? Number(formData.get("longitude")) : null;
    const address = formData.get("address") as string;
    const routeId = formData.get("routeId") as string;
    const notes = formData.get("notes") as string;

    const files = formData.getAll("photos") as File[];
    const uploadedPhotoUrls: string[] = [];

    for (const file of files) {
      if (!file || typeof file === "string") continue;
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileExt = file.name.split(".").pop() || "jpg";
      const randomString = Math.random().toString(36).substring(2, 9);
      const fileName = `${companySlug}-${Date.now()}-${randomString}.${fileExt}`;
      const filePath = `shops/${fileName}`;

      let { error: uploadError } = await supabaseAdmin.storage
        .from("customer")
        .upload(filePath, buffer, { contentType: file.type });

      let publicURLData;
      if (!uploadError) {
        publicURLData = supabaseAdmin.storage
          .from("customer")
          .getPublicUrl(filePath).data;
      } else {
        // Fallback to company-assets
        const fallbackRes = await supabaseAdmin.storage
          .from("company-assets")
          .upload(filePath, buffer, { contentType: file.type });
        if (!fallbackRes.error) {
          publicURLData = supabaseAdmin.storage
            .from("company-assets")
            .getPublicUrl(filePath).data;
        } else {
          throw new Error(`Server upload failed: ${uploadError.message}`);
        }
      }

      if (publicURLData?.publicUrl) {
        uploadedPhotoUrls.push(publicURLData.publicUrl);
      }
    }

    const company = await prisma.company.findUnique({
      where: { slug: companySlug },
    });

    if (!company) {
      return NextResponse.json({ success: false, error: "Company not found." }, { status: 404 });
    }

    const count = await prisma.customer.count({ where: { companyId: company.id } });
    const code = `CUST-${String(count + 1).padStart(4, "0")}`;

    const customer = await prisma.customer.create({
      data: {
        companyId: company.id,
        code,
        name,
        ownerName,
        phone,
        businessType,
        customerTypes,
        creditLimit: customerTypes.includes("Credit") ? creditLimit : null,
        creditPeriodDays: customerTypes.includes("Credit") ? creditPeriodDays : null,
        latitude,
        longitude,
        address,
        photos: uploadedPhotoUrls,
        notes,
      },
    });

    if (businessType && businessType.trim()) {
      await prisma.businessType.upsert({
        where: { companyId_name: { companyId: company.id, name: businessType.trim() } },
        update: {},
        create: { companyId: company.id, name: businessType.trim() },
      }).catch((err: any) => console.error("BusinessType upsert error:", err));
    }

    if (routeId) {
      // Check if relation already exists to prevent duplicate key errors
      const existingLink = await prisma.routeCustomer.findFirst({
        where: { routeId, customerId: customer.id },
      });

      if (!existingLink) {
        await prisma.routeCustomer.create({
          data: {
            routeId,
            customerId: customer.id,
          },
        });
      }
    }

    return NextResponse.json({ success: true, customer } as any);
  } catch (error) {
    console.error("Customer creation error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}