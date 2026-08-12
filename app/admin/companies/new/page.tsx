import CompanyForm from "@/components/companies/company-form";
import {
  requireSuperAdmin,
} from "@/lib/auth/authorization";


export  default async function NewCompanyPage() {
      const user =
        await requireSuperAdmin();
  return <CompanyForm />;
}