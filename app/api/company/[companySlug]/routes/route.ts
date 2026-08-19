import { NextRequest, NextResponse } from "next/server";
import {
  listCompanyRoutes,
  createCompanyRoute,
} from "@/lib/routes/service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const routes = await listCompanyRoutes(companySlug);
    return NextResponse.json({ success: true, routes, data: routes });
  } catch (error) {
    console.error("Fetch routes error:", error);
    const message = error instanceof Error ? error.message : "Unable to load routes.";
    return NextResponse.json({ success: false, routes: [], data: [], error: message }, { status: 200 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string }> }
) {
  try {
    const { companySlug } = await params;
    const body = await request.json();
    const route = await createCompanyRoute(companySlug, body);
    return NextResponse.json({ success: true, route, message: "Route created successfully." }, { status: 201 });
  } catch (error) {
    console.error("Create route error:", error);
    const message = error instanceof Error ? error.message : "Unable to create route.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

