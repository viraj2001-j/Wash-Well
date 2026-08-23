import { PrismaClient } from "../app/generated/prisma/client"; 
import { PrismaPg } from "@prisma/adapter-pg"; 

const globalForPrisma = global as unknown as {
  prisma?: PrismaClient; 
}; 

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL, 
}); 

export function getDbClient(): PrismaClient {
  if (!globalForPrisma.prisma || !(globalForPrisma.prisma as any).readyOrderFinalization) {
    globalForPrisma.prisma = new PrismaClient({
      adapter,
    });
  }
  return globalForPrisma.prisma;
}

const prisma = getDbClient();
export default prisma;