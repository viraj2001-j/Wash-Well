// import CompanyForm from "@/components/companies/company-form";
// import {
//   requireSuperAdmin,
// } from "@/lib/auth/authorization";


// export  default async function NewCompanyPage() {
//       const user =
//         await requireSuperAdmin();
//   return <CompanyForm />;
// }


import { requireSuperAdmin } from "@/lib/auth/authorization";
import NewCompanyPage from "@/components/companies/view/new-company-page";

export default async function NewCompanyRoute() {
  await requireSuperAdmin();

  return <NewCompanyPage />;
}