/**
 * Safely converts Prisma Decimal, Date, and BigInt objects to plain serializable JSON objects
 * for Next.js Server Component to Client Component boundaries.
 */
export function serializeData<T>(data: T): T {
  if (data === null || data === undefined) return data;
  return JSON.parse(JSON.stringify(data));
}
