import { NextRequest, NextResponse } from "next/server";
import {
  getCompanyRouteById,
  updateCompanyRoute,
  deleteCompanyRoute,
} from "@/lib/routes/service";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string; routeId: string }> }
) {
  try {
    const { companySlug, routeId } = await params;
    const route = await getCompanyRouteById(companySlug, routeId);
    return NextResponse.json({ success: true, route, data: route });
  } catch (error) {
    console.error("Fetch single route error:", error);
    const message = error instanceof Error ? error.message : "Unable to load route details.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string; routeId: string }> }
) {
  try {
    const { companySlug, routeId } = await params;
    const body = await request.json();
    const route = await updateCompanyRoute(companySlug, routeId, body);
    return NextResponse.json({ success: true, route, message: "Route updated successfully." });
  } catch (error) {
    console.error("Update route error:", error);
    const message = error instanceof Error ? error.message : "Unable to update route.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ companySlug: string; routeId: string }> }
) {
  try {
    const { companySlug, routeId } = await params;
    const result = await deleteCompanyRoute(companySlug, routeId);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Delete route error:", error);
    const message = error instanceof Error ? error.message : "Unable to delete route.";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
