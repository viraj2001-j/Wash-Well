import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/authorization";
import prisma from "@/lib/db";

export default async function DashboardPage() {
  const user = await requireUser();

  /*
   * Server-side auto-routing based on verified role and tenant membership:
   * 1. SUPERADMIN -> Super Admin dashboard (/admin/companies)
   * 2. Company user -> Assigned tenant dashboard (/c/[companySlug]/dashboard)
   * 3. Unassigned/inactive user -> /unauthorized
   */
  if (user.role === "SUPERADMIN") {
    redirect("/admin/companies");
  }

  const companyUser = await prisma.companyUser.findFirst({
    where: {
      userId: user.id,
      isActive: true,
    },
    include: {
      company: true,
    },
  });

  if (companyUser && companyUser.company?.isActive) {
    redirect(`/c/${companyUser.company.slug}/dashboard`);
  }

  redirect("/unauthorized");
}