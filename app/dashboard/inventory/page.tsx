import {
  requirePageAccess,
} from "@/lib/auth/page-authorization";

export default async function InventoryPage() {
  const user =
    await requirePageAccess(
      "inventory"
    );

  return (
    <main>
      <h1>
        Inventory
      </h1>
    </main>
  );
}