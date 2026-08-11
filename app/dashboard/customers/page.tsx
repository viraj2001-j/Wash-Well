import {
  requirePageAccess,
} from "@/lib/auth/page-authorization";

export default async function CustomersPage() {
  const user =
    await requirePageAccess(
      "customers"
    );

  return (
    <main>
      <h1>
        Customers
      </h1>
    </main>
  );
}