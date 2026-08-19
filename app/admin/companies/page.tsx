// import CompaniesPage from "@/components/companies/companies-page";

// export default function Page() {
//   return <CompaniesPage />;
// }

import CompaniesPage from "@/components/companies/view/companies-page";
import { requireSuperAdmin } from "@/lib/auth/authorization";

export default async function CompaniesPageRoute() {
  await requireSuperAdmin();

  return <CompaniesPage />;
}