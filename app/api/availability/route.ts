import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { generateSlots, type Interval } from "@/lib/slots";
import type { ServiceRow } from "@/lib/db";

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

  const { data: service } = await supabase
    .from("services")
    .select("duration_minutes")
    .eq("id", serviceId)
    .maybeSingle<Pick<ServiceRow, "duration_minutes">>();

  if (!service) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }

  // Fetch the dentist's active appointments for the requested day.
  const [year, month, day] = date.split("-").map(Number);
  const dayStart = new Date(year, month - 1, day, 0, 0, 0, 0);
  const dayEnd = new Date(year, month - 1, day + 1, 0, 0, 0, 0);

  const { data: booked, error } = await supabase
    .from("appointments")
    .select("start_time, end_time")
    .eq("dentist_id", dentistId)
    .eq("status", "BOOKED")
    .gte("start_time", dayStart.toISOString())
    .lt("start_time", dayEnd.toISOString());

  if (error) {
    console.error("Failed to load availability", error);
    return NextResponse.json(
      { error: "Failed to load availability" },
      { status: 500 },
    );
  }

  const busy: Interval[] = (booked ?? []).map((b) => ({
    start: new Date(b.start_time),
    end: new Date(b.end_time),
  }));

  const slots = generateSlots(date, service.duration_minutes, busy);

  return NextResponse.json({
    date,
    durationMinutes: service.duration_minutes,
    slots,
  });
}
