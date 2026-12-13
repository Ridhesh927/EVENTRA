import 'dotenv/config';
import { prisma } from '../src/config/prisma.js';
import { seedDatabase } from '../src/config/seed.js';

seedDatabase()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
