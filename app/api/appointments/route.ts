import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import {
  APPOINTMENT_SELECT,
  mapAppointment,
  type AppointmentRow,
} from "@/lib/db";
import { BUSINESS_HOURS, BOOKING_WINDOW_DAYS } from "@/lib/businessHours";

// GET /api/appointments?date=YYYY-MM-DD&dentistId=...&q=...&status=...
// Used by the admin dashboard.
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const date = searchParams.get("date");
  const dentistId = searchParams.get("dentistId");
  const q = searchParams.get("q");
  const status = searchParams.get("status");

  let query = supabase
    .from("appointments")
    .select(APPOINTMENT_SELECT)
    .order("start_time", { ascending: true });

  if (status === "BOOKED" || status === "CANCELLED") {
    query = query.eq("status", status);
  }

  if (dentistId) query = query.eq("dentist_id", dentistId);

  if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    const [year, month, day] = date.split("-").map(Number);
    const dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
    const dayEnd = new Date(year, month - 1, day + 1, 0, 0, 0, 0);
    query = query
      .gte("start_time", dayStart.toISOString())
      .lt("start_time", dayEnd.toISOString());
  }

  if (q && q.trim()) {
    // Strip characters that are significant in PostgREST's `or` filter syntax
    // so user input can't break out of the pattern.
    const term = q.trim().replace(/[,()*%\\:]/g, "");
    if (term) {
      query = query.or(
        `patient_name.ilike.%${term}%,patient_email.ilike.%${term}%,patient_phone.ilike.%${term}%`,
      );
    }
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to load appointments", error);
    return NextResponse.json(
      { error: "Failed to load appointments" },
      { status: 500 },
    );
  }

  return NextResponse.json(
    (data as unknown as AppointmentRow[]).map(mapAppointment),
  );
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

  const [{ data: service }, { data: dentist }] = await Promise.all([
    supabase
      .from("services")
      .select("duration_minutes")
      .eq("id", serviceId)
      .maybeSingle<{ duration_minutes: number }>(),
    supabase.from("dentists").select("id").eq("id", dentistId).maybeSingle(),
  ]);
  if (!service)
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  if (!dentist)
    return NextResponse.json({ error: "Dentist not found" }, { status: 404 });

  const end = new Date(start.getTime() + service.duration_minutes * 60_000);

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
  const endMinutes = startMinutes + service.duration_minutes;
  if (!hours || startMinutes < hours.open || endMinutes > hours.close) {
    return NextResponse.json(
      { error: "That time is outside clinic hours." },
      { status: 400 },
    );
  }

  // --- Conflict check + create ---
  // A GiST exclusion constraint on `dental.appointments` makes overlapping
  // BOOKED slots for the same dentist impossible at the database level, so the
  // insert itself is the atomic conflict check (no transaction needed). A
  // collision surfaces as Postgres error 23P01 (exclusion_violation).
  const { data, error } = await supabase
    .from("appointments")
    .insert({
      patient_name: patientName.trim(),
      patient_email: patientEmail.trim(),
      patient_phone: patientPhone.trim(),
      notes: notes?.trim() || null,
      start_time: start.toISOString(),
      end_time: end.toISOString(),
      service_id: serviceId,
      dentist_id: dentistId,
    })
    .select(APPOINTMENT_SELECT)
    .single();

  if (error) {
    if (error.code === "23P01") {
      return NextResponse.json(
        { error: "Sorry, that slot was just booked. Please choose another." },
        { status: 409 },
      );
    }
    console.error("Failed to create appointment", error);
    return NextResponse.json(
      { error: "Something went wrong creating your appointment." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    mapAppointment(data as unknown as AppointmentRow),
    { status: 201 },
  );
}
