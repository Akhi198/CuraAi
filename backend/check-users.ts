import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        accountStatus: true,
      },
    });
    console.log('USERS_IN_DB:');
    console.log(JSON.stringify(users, null, 2));
  } catch (err) {
    console.error('DB_ERROR:', err);
  } finally {
    await prisma.$disconnect();
  }
}

main();
