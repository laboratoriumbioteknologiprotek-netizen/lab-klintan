// prisma/seed.js
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash("admin123", 10);

  await prisma.admin.upsert({
    where: { username: "admin" },
    update: {},
    create: {
      username: "admin",
      password: hashedPassword,
      nama: "Administrator Lab Klintan",
    },
  });

  console.log("✅ Seed complete: admin / admin123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
