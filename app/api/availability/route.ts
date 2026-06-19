import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateSlots, type Interval } from "@/lib/slots";

// GET /api/availability?date=YYYY-MM-DD&serviceId=...&dentistId=...
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const serviceId = searchParams.get("serviceId");
  const dentistId = searchParams.get("dentistId");

  if (!date || !serviceId || !dentistId) {
    return NextResponse.json(
      { error: "date, serviceId and dentistId are required" },
      { status: 400 },
    );
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date format" }, { status: 400 });
  }

  const service = await prisma.service.findUnique({ where: { id: serviceId } });
  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // Fetch the dentist's active appointments for the requested day.
  const [year, month, day] = date.split("-").map(Number);
  const dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
  const dayEnd = new Date(year, month - 1, day + 1, 0, 0, 0, 0);

  const booked = await prisma.appointment.findMany({
    where: {
      dentistId,
      status: "BOOKED",
      startTime: { gte: dayStart, lt: dayEnd },
    },
    select: { startTime: true, endTime: true },
  });

  const busy: Interval[] = booked.map((b) => ({
    start: b.startTime,
    end: b.endTime,
  }));

  const slots = generateSlots(date, service.durationMinutes, busy);

  return NextResponse.json({
    date,
    durationMinutes: service.durationMinutes,
    slots,
  });
}
