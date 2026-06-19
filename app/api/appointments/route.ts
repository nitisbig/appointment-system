import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { BUSINESS_HOURS, BOOKING_WINDOW_DAYS } from "@/lib/businessHours";

// GET /api/appointments?date=YYYY-MM-DD&dentistId=...&q=...&status=...
// Used by the admin dashboard.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const dentistId = searchParams.get("dentistId");
  const q = searchParams.get("q");
  const status = searchParams.get("status");

  const where: Record<string, unknown> = {};

  if (status === "BOOKED" || status === "CANCELLED") {
    where.status = status;
  }

  if (dentistId) where.dentistId = dentistId;

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-").map(Number);
    where.startTime = {
      gte: new Date(year, month - 1, day, 0, 0, 0, 0),
      lt: new Date(year, month - 1, day + 1, 0, 0, 0, 0),
    };
  }

  if (q && q.trim()) {
    const term = q.trim();
    where.OR = [
      { patientName: { contains: term } },
      { patientEmail: { contains: term } },
      { patientPhone: { contains: term } },
    ];
  }

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { startTime: "asc" },
    include: { service: true, dentist: true },
  });

  return NextResponse.json(appointments);
}

// POST /api/appointments  -> create a booking
export async function POST(req: NextRequest) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const {
    patientName,
    patientEmail,
    patientPhone,
    notes,
    startISO,
    serviceId,
    dentistId,
  } = body ?? {};

  // --- Field validation ---
  const errors: string[] = [];
  if (!patientName?.trim()) errors.push("Name is required");
  if (!patientEmail?.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(patientEmail))
    errors.push("A valid email is required");
  if (!patientPhone?.trim()) errors.push("Phone is required");
  if (!startISO) errors.push("A time slot is required");
  if (!serviceId) errors.push("A service is required");
  if (!dentistId) errors.push("A dentist is required");

  if (errors.length) {
    return NextResponse.json({ error: errors.join(". ") }, { status: 400 });
  }

  const start = new Date(startISO);
  if (isNaN(start.getTime())) {
    return NextResponse.json({ error: "Invalid time slot" }, { status: 400 });
  }

  const [service, dentist] = await Promise.all([
    prisma.service.findUnique({ where: { id: serviceId } }),
    prisma.dentist.findUnique({ where: { id: dentistId } }),
  ]);
  if (!service)
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  if (!dentist)
    return NextResponse.json({ error: "Dentist not found" }, { status: 404 });

  const end = new Date(start.getTime() + service.durationMinutes * 60_000);

  // --- Temporal validation ---
  const now = new Date();
  if (start <= now) {
    return NextResponse.json(
      { error: "That time has already passed. Please pick another slot." },
      { status: 400 },
    );
  }

  const windowEnd = new Date(now.getTime() + BOOKING_WINDOW_DAYS * 86_400_000);
  if (start > windowEnd) {
    return NextResponse.json(
      { error: `Bookings are only open ${BOOKING_WINDOW_DAYS} days ahead.` },
      { status: 400 },
    );
  }

  // --- Business-hours validation ---
  const hours = BUSINESS_HOURS[start.getDay()];
  const startMinutes = start.getHours() * 60 + start.getMinutes();
  const endMinutes = startMinutes + service.durationMinutes;
  if (!hours || startMinutes < hours.open || endMinutes > hours.close) {
    return NextResponse.json(
      { error: "That time is outside clinic hours." },
      { status: 400 },
    );
  }

  // --- Atomic conflict check + create ---
  try {
    const appointment = await prisma.$transaction(async (tx) => {
      const conflict = await tx.appointment.findFirst({
        where: {
          dentistId,
          status: "BOOKED",
          startTime: { lt: end },
          endTime: { gt: start },
        },
        select: { id: true },
      });

      if (conflict) {
        throw new Error("SLOT_TAKEN");
      }

      return tx.appointment.create({
        data: {
          patientName: patientName.trim(),
          patientEmail: patientEmail.trim(),
          patientPhone: patientPhone.trim(),
          notes: notes?.trim() || null,
          startTime: start,
          endTime: end,
          serviceId,
          dentistId,
        },
        include: { service: true, dentist: true },
      });
    });

    return NextResponse.json(appointment, { status: 201 });
  } catch (e: any) {
    if (e.message === "SLOT_TAKEN") {
      return NextResponse.json(
        { error: "Sorry, that slot was just booked. Please choose another." },
        { status: 409 },
      );
    }
    console.error("Failed to create appointment", e);
    return NextResponse.json(
      { error: "Something went wrong creating your appointment." },
      { status: 500 },
    );
  }
}
