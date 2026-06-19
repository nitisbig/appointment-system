"use client";

import { useEffect, useState } from "react";
import type { Appointment, Dentist } from "@/lib/types";
import { formatDateLong, formatTime, formatPrice } from "@/lib/format";

export default function AdminDashboard({ dentists }: { dentists: Dentist[] }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState("");
  const [dentistId, setDentistId] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("BOOKED");

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (date) params.set("date", date);
      if (dentistId) params.set("dentistId", dentistId);
      if (q.trim()) params.set("q", q.trim());
      if (status) params.set("status", status);
      const res = await fetch(`/api/appointments?${params}`);
      if (!res.ok) throw new Error("Failed to load appointments");
      setAppointments(await res.json());
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(load, 250); // debounce search typing
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, dentistId, q, status]);

  async function cancel(id: string) {
    if (!confirm("Cancel this appointment?")) return;
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) load();
    else alert("Could not cancel appointment.");
  }

  const upcomingCount = appointments.filter(
    (a) => a.status === "BOOKED" && new Date(a.startTime) >= new Date(),
  ).length;

  return (
    <div>
      {/* Filters */}
      <div className="card mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
        <label className="text-sm font-medium text-slate-700">
          Dentist
          <select
            value={dentistId}
            onChange={(e) => setDentistId(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            <option value="">All dentists</option>
            {dentists.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Status
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          >
            <option value="BOOKED">Booked</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="">All</option>
          </select>
        </label>
        <label className="text-sm font-medium text-slate-700">
          Search patient
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Name, email or phone"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-200"
          />
        </label>
      </div>

      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {loading
            ? "Loading…"
            : `${appointments.length} appointment${
                appointments.length === 1 ? "" : "s"
              } · ${upcomingCount} upcoming`}
        </p>
        <button
          onClick={() => {
            setDate("");
            setDentistId("");
            setQ("");
            setStatus("BOOKED");
          }}
          className="text-sm font-medium text-slate-500 hover:text-brand-700"
        >
          Reset filters
        </button>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Dentist</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {!loading && appointments.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-slate-400"
                >
                  No appointments match these filters.
                </td>
              </tr>
            )}
            {appointments.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3 align-top">
                  <div className="font-medium text-slate-900">
                    {formatDateLong(a.startTime)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {formatTime(a.startTime)} – {formatTime(a.endTime)}
                  </div>
                </td>
                <td className="px-4 py-3 align-top">
                  <div className="font-medium text-slate-900">
                    {a.patientName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {a.patientEmail}
                  </div>
                  <div className="text-xs text-slate-500">
                    {a.patientPhone}
                  </div>
                  {a.notes && (
                    <div className="mt-1 text-xs italic text-slate-400">
                      “{a.notes}”
                    </div>
                  )}
                </td>
                <td className="px-4 py-3 align-top">
                  <div className="text-slate-900">{a.service.name}</div>
                  <div className="text-xs text-slate-500">
                    {formatPrice(a.service.priceCents)}
                  </div>
                </td>
                <td className="px-4 py-3 align-top text-slate-700">
                  {a.dentist.name}
                </td>
                <td className="px-4 py-3 align-top">
                  <StatusBadge status={a.status} />
                </td>
                <td className="px-4 py-3 text-right align-top">
                  {a.status === "BOOKED" ? (
                    <button
                      onClick={() => cancel(a.id)}
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Cancel
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const booked = status === "BOOKED";
  return (
    <span
      className={[
        "inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold",
        booked ? "bg-brand-100 text-brand-700" : "bg-slate-100 text-slate-500",
      ].join(" ")}
    >
      {booked ? "Booked" : "Cancelled"}
    </span>
  );
}
