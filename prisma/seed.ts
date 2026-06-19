import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Clear existing data so the seed is idempotent.
  await prisma.appointment.deleteMany();
  await prisma.service.deleteMany();
  await prisma.dentist.deleteMany();

  await prisma.dentist.createMany({
    data: [
      {
        name: "Dr. Ava Thornton",
        title: "Lead Dentist, DDS",
        bio: "15+ years in general and cosmetic dentistry, with a gentle, patient-first approach.",
        photoUrl:
          "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&q=80&auto=format&fit=crop",
      },
      {
        name: "Dr. Marcus Lee",
        title: "Orthodontist, DMD",
        bio: "Specialist in aligners and braces, helping patients of all ages achieve confident smiles.",
        photoUrl:
          "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80&auto=format&fit=crop",
      },
      {
        name: "Dr. Priya Nair",
        title: "Periodontist, DDS",
        bio: "Focused on gum health and dental implants using the latest minimally invasive techniques.",
        photoUrl:
          "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&q=80&auto=format&fit=crop",
      },
    ],
  });

  await prisma.service.createMany({
    data: [
      {
        name: "Routine Check-up & Cleaning",
        description: "Comprehensive exam, professional cleaning, and polish.",
        durationMinutes: 30,
        priceCents: 9000,
      },
      {
        name: "Teeth Whitening",
        description: "In-office whitening for a brighter smile in one visit.",
        durationMinutes: 60,
        priceCents: 25000,
      },
      {
        name: "Dental Filling",
        description: "Tooth-colored composite filling to restore a cavity.",
        durationMinutes: 45,
        priceCents: 18000,
      },
      {
        name: "Root Canal Therapy",
        description: "Treatment to save an infected or badly damaged tooth.",
        durationMinutes: 90,
        priceCents: 80000,
      },
      {
        name: "Orthodontic Consultation",
        description: "Assessment and personalized plan for braces or aligners.",
        durationMinutes: 30,
        priceCents: 5000,
      },
      {
        name: "Dental Implant Consultation",
        description: "Evaluation and planning for tooth replacement.",
        durationMinutes: 45,
        priceCents: 7000,
      },
    ],
  });

  const dentists = await prisma.dentist.findMany();
  const services = await prisma.service.findMany();

  // Seed a couple of sample appointments for tomorrow so /admin isn't empty.
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  const sample = services[0];
  const end = new Date(tomorrow.getTime() + sample.durationMinutes * 60_000);

  await prisma.appointment.create({
    data: {
      patientName: "Jordan Smith",
      patientEmail: "jordan@example.com",
      patientPhone: "555-0142",
      notes: "First visit, mild sensitivity.",
      startTime: tomorrow,
      endTime: end,
      serviceId: sample.id,
      dentistId: dentists[0].id,
    },
  });

  console.log(
    `Seeded ${dentists.length} dentists, ${services.length} services, 1 sample appointment.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
