import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// PATCH /api/appointments/:id  -> update status (e.g. cancel)
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { status } = body ?? {};
  if (status !== "BOOKED" && status !== "CANCELLED") {
    return NextResponse.json(
      { error: "status must be BOOKED or CANCELLED" },
      { status: 400 },
    );
  }

  const existing = await prisma.appointment.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }

  const updated = await prisma.appointment.update({
    where: { id: params.id },
    data: { status },
    include: { service: true, dentist: true },
  });

  return NextResponse.json(updated);
}

// GET /api/appointments/:id  -> single appointment (used by confirmation page)
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const appointment = await prisma.appointment.findUnique({
    where: { id: params.id },
    include: { service: true, dentist: true },
  });
  if (!appointment) {
    return NextResponse.json({ error: "Appointment not found" }, { status: 404 });
  }
  return NextResponse.json(appointment);
}
