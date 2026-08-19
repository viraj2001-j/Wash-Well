import { NextRequest, NextResponse } from "next/server";
import {
  listCompanyCustomerTags,
  createCompanyCustomerTag,
} from "@/lib/customer-tags/service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const tags = await listCompanyCustomerTags(companySlug);
    return NextResponse.json({ success: true, tags, data: tags });
  } catch (error) {
    console.error("Fetch customer tags error:", error);
    const message = error instanceof Error ? error.message : "Unable to load customer tags.";
    return NextResponse.json({ success: false, tags: [], data: [], error: message }, { status: 200 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const body = await request.json();
    const tag = await createCompanyCustomerTag(companySlug, body);
    return NextResponse.json({ success: true, tag, message: "Tag created successfully." }, { status: 201 });
  } catch (error) {
    console.error("Create customer tag error:", error);
    const message = error instanceof Error ? error.message : "Unable to create tag.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
