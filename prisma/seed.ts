import { PrismaClient } from "../src/generated/prisma";

const prisma = new PrismaClient();

async function main() {
  const services = await Promise.all(
    ["Service 1", "Service 2", "Service 3"].map(name =>
      prisma.service.upsert({
        where: { name },
        update: {},
        create: { name },
      })
    )
  );

  for (let i = 1; i <= 8; i++) {
    const provider = await prisma.provider.upsert({
      where: { email: `provider${i}@prowider.test` },
      update: {},
      create: {
        name: `Provider ${i}`,
        email: `provider${i}@prowider.test`,
        monthlyQuota: 10,
      },
    });

    const offeredServices =
      i <= 4 ? [services[0], services[2]] : [services[1], services[2]];

    for (const service of offeredServices) {
      await prisma.providerService.upsert({
        where: {
          providerId_serviceId: {
            providerId: provider.id,
            serviceId: service.id,
          },
        },
        update: {},
        create: {
          providerId: provider.id,
          serviceId: service.id,
        },
      });
    }
  }

  console.log("Successfully added 3 services and 8 providers!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
