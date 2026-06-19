import { supabase } from "./supabase";
import type { Appointment, Dentist, Service } from "./types";

// Postgres uses snake_case column names; the app/UI uses camelCase. These row
// types describe exactly what Supabase returns, and the map* helpers below
// convert them into the camelCase shapes the components already expect.

export type DentistRow = {
  id: string;
  name: string;
  title: string;
  bio: string;
  photo_url: string;
};

export type ServiceRow = {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price_cents: number;
};

export type AppointmentRow = {
  id: string;
  patient_name: string;
  patient_email: string;
  patient_phone: string;
  notes: string | null;
  start_time: string;
  end_time: string;
  status: string;
  service: ServiceRow | null;
  dentist: DentistRow | null;
};

// Embeds the related service and dentist so a single query returns the nested
// objects the booking/admin UIs render.
export const APPOINTMENT_SELECT =
  "id, patient_name, patient_email, patient_phone, notes, start_time, end_time, status, service:services(*), dentist:dentists(*)";

export function mapDentist(r: DentistRow): Dentist {
  return {
    id: r.id,
    name: r.name,
    title: r.title,
    bio: r.bio,
    photoUrl: r.photo_url,
  };
}

export function mapService(r: ServiceRow): Service {
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    durationMinutes: r.duration_minutes,
    priceCents: r.price_cents,
  };
}

export function mapAppointment(r: AppointmentRow): Appointment {
  return {
    id: r.id,
    patientName: r.patient_name,
    patientEmail: r.patient_email,
    patientPhone: r.patient_phone,
    notes: r.notes,
    startTime: r.start_time,
    endTime: r.end_time,
    status: r.status === "CANCELLED" ? "CANCELLED" : "BOOKED",
    service: mapService(r.service as ServiceRow),
    dentist: mapDentist(r.dentist as DentistRow),
  };
}

// Shared fetch helpers for the server components. They degrade to an empty list
// on error so a transient DB hiccup renders an empty section rather than a 500.
export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("price_cents", { ascending: true });
  if (error) {
    console.error("Failed to load services", error);
    return [];
  }
  return (data as ServiceRow[]).map(mapService);
}

export async function getDentists(): Promise<Dentist[]> {
  const { data, error } = await supabase
    .from("dentists")
    .select("*")
    .order("name", { ascending: true });
  if (error) {
    console.error("Failed to load dentists", error);
    return [];
  }
  return (data as DentistRow[]).map(mapDentist);
}
