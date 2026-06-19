export type Service = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  priceCents: number;
};

export type Dentist = {
  id: string;
  name: string;
  title: string;
  bio: string;
  photoUrl: string;
};

export type Slot = {
  startISO: string;
  endISO: string;
  label: string;
};

export type Appointment = {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  notes: string | null;
  startTime: string;
  endTime: string;
  status: "BOOKED" | "CANCELLED";
  service: Service;
  dentist: Dentist;
};
