import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import {
  APPOINTMENT_SELECT,
  mapAppointment,
  type AppointmentRow,
} from "@/lib/db";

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

  const { data, error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", params.id)
    .select(APPOINTMENT_SELECT)
    .maybeSingle();

  if (error) {
    console.error("Failed to update appointment", error);
    return NextResponse.json(
      { error: "Failed to update appointment" },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "Appointment not found" },
      { status: 404 },
    );
  }

  return NextResponse.json(mapAppointment(data as unknown as AppointmentRow));
}

// GET /api/appointments/:id  -> single appointment (used by confirmation page)
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const { data, error } = await supabase
    .from("appointments")
    .select(APPOINTMENT_SELECT)
    .eq("id", params.id)
    .maybeSingle();

  if (error) {
    console.error("Failed to load appointment", error);
    return NextResponse.json(
      { error: "Failed to load appointment" },
      { status: 500 },
    );
  }
  if (!data) {
    return NextResponse.json(
      { error: "Appointment not found" },
      { status: 404 },
    );
  }

  return NextResponse.json(mapAppointment(data as unknown as AppointmentRow));
}
