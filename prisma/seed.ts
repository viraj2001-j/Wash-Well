 import prisma from "../lib/db";

async function main() {
  const companyTypes = [
    {
      name: "Beverage Distribution",
      code: "BEVERAGE",
      description: "Beverage sales and distribution businesses",
    },
    {
      name: "Laundry & Dry Cleaning",
      code: "LAUNDRY",
      description: "Laundry and dry cleaning businesses",
    },
    {
      name: "Restaurant",
      code: "RESTAURANT",
      description: "Restaurants and food service businesses",
    },
    {
      name: "Hotel",
      code: "HOTEL",
      description: "Hotels and accommodation businesses",
    },
    {
      name: "Retail",
      code: "RETAIL",
      description: "Retail businesses",
    },
    {
      name: "Wholesale",
      code: "WHOLESALE",
      description: "Wholesale businesses",
    },
    {
      name: "Manufacturing",
      code: "MANUFACTURING",
      description: "Manufacturing businesses",
    },
    {
      name: "Service",
      code: "SERVICE",
      description: "Service-based businesses",
    },
    {
      name: "Distribution",
      code: "DISTRIBUTION",
      description: "Distribution businesses",
    },
    {
      name: "Other",
      code: "OTHER",
      description: "Other types of businesses",
    },
  ];

  for (const type of companyTypes) {
    await prisma.companyType.upsert({
      where: {
        code: type.code,
      },
      update: {
        name: type.name,
        description: type.description,
      },
      create: type,
    });
  }

  console.log("Company types seeded successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });