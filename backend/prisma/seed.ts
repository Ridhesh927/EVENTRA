import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.user.upsert({
      where: { email: adminEmail },
      update: { role: 'ADMIN' },
      create: {
        name: 'Eventra Admin',
        email: adminEmail,
        passwordHash,
        role: 'ADMIN',
      },
    });
    console.log(`Seeded ADMIN user: ${adminEmail}`);
  } else {
    console.log('Skipping ADMIN seed (set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env).');
  }

  const sampleEvents = [
    {
      code: 'EVT-CONCERT-01',
      title: 'Midnight Synthwave Live',
      description: 'Live electronic music experience.',
      venue: 'Indiranagar Arena, Bengaluru',
      category: 'Concert',
      eventDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      pricePaise: 149900,
      totalSeats: 120,
      availableSeats: 120,
    },
    {
      code: 'EVT-CONF-01',
      title: 'Full-Stack TDD Summit 2026',
      description: 'Hands-on engineering conference.',
      venue: 'HICC Convention, Hyderabad',
      category: 'Conference',
      eventDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      pricePaise: 249900,
      totalSeats: 80,
      availableSeats: 80,
    },
    {
      code: 'EVT-WORK-01',
      title: 'React & Tailwind Craft Workshop',
      description: 'Interactive UI architecture workshop.',
      venue: 'Koramangala Studio, Bengaluru',
      category: 'Workshop',
      eventDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      pricePaise: 79900,
      totalSeats: 40,
      availableSeats: 40,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { code: event.code },
      update: {},
      create: event,
    });
  }
  console.log(`Seeded ${sampleEvents.length} sample events.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
