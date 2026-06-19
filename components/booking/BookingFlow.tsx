"use client";

import { useEffect, useMemo, useState } from "react";
import type { Service, Dentist, Slot, Appointment } from "@/lib/types";
import {
  formatPrice,
  formatDuration,
  formatDateLong,
  formatTime,
  toDateInputValue,
} from "@/lib/format";
import StepIndicator from "./StepIndicator";

type Step = 0 | 1 | 2 | 3 | 4;

export default function BookingFlow({
  services,
  dentists,
}: {
  services: Service[];
  dentists: Dentist[];
}) {
  const [step, setStep] = useState<Step>(0);

  const [service, setService] = useState<Service | null>(null);
  const [dentist, setDentist] = useState<Dentist | null>(null);
  const [date, setDate] = useState<string>(toDateInputValue(new Date()));
  const [slot, setSlot] = useState<Slot | null>(null);

  const [form, setForm] = useState({
    patientName: "",
    patientEmail: "",
    patientPhone: "",
    notes: "",
  });

  const [confirmed, setConfirmed] = useState<Appointment | null>(null);

  const go = (s: Step) => {
    setStep(s);
    if (typeof window !== "undefined")
      window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mx-auto max-w-3xl">
      <StepIndicator current={step} />

      {step === 0 && (
        <ServiceStep
          services={services}
          selected={service}
          onSelect={(s) => {
            setService(s);
            setSlot(null);
            go(1);
          }}
        />
      )}

      {step === 1 && service && (
        <DentistStep
          dentists={dentists}
          selected={dentist}
          onBack={() => go(0)}
          onSelect={(d) => {
            setDentist(d);
            setSlot(null);
            go(2);
          }}
        />
      )}

      {step === 2 && service && dentist && (
        <DateTimeStep
          service={service}
          dentist={dentist}
          date={date}
          setDate={(d) => {
            setDate(d);
            setSlot(null);
          }}
          slot={slot}
          onSelectSlot={setSlot}
          onBack={() => go(1)}
          onNext={() => go(3)}
        />
      )}

      {step === 3 && service && dentist && slot && (
        <DetailsStep
          service={service}
          dentist={dentist}
          slot={slot}
          form={form}
          setForm={setForm}
          onBack={() => go(2)}
          onConfirmed={(appt) => {
            setConfirmed(appt);
            go(4);
          }}
        />
      )}

      {step === 4 && confirmed && (
        <ConfirmationStep appointment={confirmed} />
      )}
    </div>
  );
}

/* ----------------------------- Step 1: Service ---------------------------- */

function ServiceStep({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  return (
    <section>
      <h2 className="text-2xl font-bold text-slate-900">
        What can we help you with?
      </h2>
      <p className="mt-1 text-slate-500">Choose a treatment to get started.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s)}
            className={[
              "card text-left transition hover:border-brand-300 hover:shadow-md",
              selected?.id === s.id && "ring-2 ring-brand-500",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-semibold text-slate-900">{s.name}</h3>
              <span className="whitespace-nowrap font-semibold text-brand-700">
                {formatPrice(s.priceCents)}
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-500">{s.description}</p>
            <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-400">
              {formatDuration(s.durationMinutes)}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}

/* ----------------------------- Step 2: Dentist ---------------------------- */

function DentistStep({
  dentists,
  selected,
  onSelect,
  onBack,
}: {
  dentists: Dentist[];
  selected: Dentist | null;
  onSelect: (d: Dentist) => void;
  onBack: () => void;
}) {
  return (
    <section>
      <BackButton onClick={onBack} />
      <h2 className="text-2xl font-bold text-slate-900">Choose your dentist</h2>
      <p className="mt-1 text-slate-500">
        Pick the provider you’d like to see.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {dentists.map((d) => (
          <button
            key={d.id}
            onClick={() => onSelect(d)}
            className={[
              "card flex gap-4 text-left transition hover:border-brand-300 hover:shadow-md",
              selected?.id === d.id && "ring-2 ring-brand-500",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={d.photoUrl}
              alt={d.name}
              className="h-16 w-16 flex-shrink-0 rounded-full object-cover"
            />
            <div>
              <h3 className="font-semibold text-slate-900">{d.name}</h3>
              <p className="text-sm font-medium text-brand-700">{d.title}</p>
              <p className="mt-1 text-sm text-slate-500">{d.bio}</p>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

/* --------------------------- Step 3: Date & Time -------------------------- */

function DateTimeStep({
  service,
  dentist,
  date,
  setDate,
  slot,
  onSelectSlot,
  onBack,
  onNext,
}: {
  service: Service;
  dentist: Dentist;
  date: string;
  setDate: (d: string) => void;
  slot: Slot | null;
  onSelectSlot: (s: Slot) => void;
  onBack: () => void;
  onNext: () => void;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = useMemo(() => toDateInputValue(new Date()), []);
  const maxDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return toDateInputValue(d);
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const params = new URLSearchParams({
      date,
      serviceId: service.id,
      dentistId: dentist.id,
    });
    fetch(`/api/availability?${params}`)
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json()).error ?? "Failed");
        return res.json();
      })
      .then((data) => {
        if (active) setSlots(data.slots);
      })
      .catch((e) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [date, service.id, dentist.id]);

  return (
    <section>
      <BackButton onClick={onBack} />
      <h2 className="text-2xl font-bold text-slate-900">Pick a date & time</h2>
      <p className="mt-1 text-slate-500">
        {service.name} with {dentist.name} · {formatDuration(service.durationMinutes)}
      </p>

      <div className="mt-6">
        <label className="block text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            value={date}
            min={today}
            max={maxDate}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 block w-full max-w-xs rounded-xl border border-slate-200 px-4 py-2.5 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold text-slate-700">
          Available times
        </h3>

        {loading && (
          <p className="mt-3 text-sm text-slate-400">Loading available slots…</p>
        )}

        {error && (
          <p className="mt-3 text-sm text-red-600">
            Couldn’t load times: {error}
          </p>
        )}

        {!loading && !error && slots.length === 0 && (
          <div className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
            No openings on this day. The clinic may be closed or fully booked —
            try another date.
          </div>
        )}

        {!loading && slots.length > 0 && (
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {slots.map((s) => (
              <button
                key={s.startISO}
                onClick={() => onSelectSlot(s)}
                className={[
                  "rounded-xl border px-2 py-2.5 text-sm font-medium transition",
                  slot?.startISO === s.startISO
                    ? "border-brand-600 bg-brand-600 text-white"
                    : "border-slate-200 text-slate-700 hover:border-brand-400 hover:bg-brand-50",
                ].join(" ")}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-end">
        <button
          className="btn-primary"
          disabled={!slot}
          onClick={onNext}
        >
          Continue
        </button>
      </div>
    </section>
  );
}

/* --------------------------- Step 4: Your Details ------------------------- */

function DetailsStep({
  service,
  dentist,
  slot,
  form,
  setForm,
  onBack,
  onConfirmed,
}: {
  service: Service;
  dentist: Dentist;
  slot: Slot;
  form: {
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    notes: string;
  };
  setForm: (f: typeof form) => void;
  onBack: () => void;
  onConfirmed: (appt: Appointment) => void;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          startISO: slot.startISO,
          serviceId: service.id,
          dentistId: dentist.id,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Booking failed");
      onConfirmed(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <BackButton onClick={onBack} />
      <h2 className="text-2xl font-bold text-slate-900">Your details</h2>

      <div className="mt-4 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">
        <p className="font-semibold">{service.name}</p>
        <p>
          {dentist.name} · {formatDateLong(slot.startISO)} at{" "}
          {formatTime(slot.startISO)}
        </p>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Full name" required>
          <input
            required
            value={form.patientName}
            onChange={update("patientName")}
            className="input"
            placeholder="Jane Doe"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" required>
            <input
              required
              type="email"
              value={form.patientEmail}
              onChange={update("patientEmail")}
              className="input"
              placeholder="jane@example.com"
            />
          </Field>
          <Field label="Phone" required>
            <input
              required
              value={form.patientPhone}
              onChange={update("patientPhone")}
              className="input"
              placeholder="(555) 012-3456"
            />
          </Field>
        </div>

        <Field label="Notes (optional)">
          <textarea
            value={form.notes}
            onChange={update("notes")}
            rows={3}
            className="input"
            placeholder="Anything we should know before your visit?"
          />
        </Field>

        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end pt-2">
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? "Booking…" : "Confirm appointment"}
          </button>
        </div>
      </form>

      <style jsx>{`
        :global(.input) {
          width: 100%;
          border-radius: 0.75rem;
          border: 1px solid rgb(226 232 240);
          padding: 0.625rem 1rem;
          outline: none;
        }
        :global(.input:focus) {
          border-color: rgb(57 194 193);
          box-shadow: 0 0 0 2px rgb(174 235 233);
        }
      `}</style>
    </section>
  );
}

/* --------------------------- Step 5: Confirmation ------------------------- */

function ConfirmationStep({ appointment }: { appointment: Appointment }) {
  return (
    <section className="text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-3xl">
        ✓
      </div>
      <h2 className="mt-4 text-2xl font-bold text-slate-900">
        You’re booked!
      </h2>
      <p className="mt-1 text-slate-500">
        A confirmation has been sent to {appointment.patientEmail}.
      </p>

      <div className="card mx-auto mt-6 max-w-md text-left">
        <Row label="Service" value={appointment.service.name} />
        <Row label="Dentist" value={appointment.dentist.name} />
        <Row label="Date" value={formatDateLong(appointment.startTime)} />
        <Row
          label="Time"
          value={`${formatTime(appointment.startTime)} – ${formatTime(
            appointment.endTime,
          )}`}
        />
        <Row label="Patient" value={appointment.patientName} />
        <Row
          label="Confirmation #"
          value={appointment.id.slice(-8).toUpperCase()}
        />
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <a href="/" className="btn-secondary">
          Back to home
        </a>
        <a href="/book" className="btn-primary">
          Book another
        </a>
      </div>
    </section>
  );
}

/* -------------------------------- Helpers -------------------------------- */

function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mb-4 text-sm font-medium text-slate-500 hover:text-brand-700"
    >
      ← Back
    </button>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      {required && <span className="text-brand-600"> *</span>}
      <div className="mt-1">{children}</div>
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className="text-sm font-medium text-slate-900">{value}</span>
    </div>
  );
}
