// Quick end-to-end check of the appointment engine against the running dev server.
const BASE = "http://localhost:3000";

function nextMonday() {
  const d = new Date();
  // advance to a Monday at least 1 day out
  do {
    d.setDate(d.getDate() + 1);
  } while (d.getDay() !== 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const log = (...a) => console.log(...a);

const services = await (await fetch(`${BASE}/api/services`)).json();
const dentists = await (await fetch(`${BASE}/api/dentists`)).json();
const service = services.find((s) => s.name.includes("Cleaning")) ?? services[0];
const dentist = dentists[1]; // use a dentist without the seeded sample appt
const date = nextMonday();

log(`Service: ${service.name} (${service.durationMinutes}m)`);
log(`Dentist: ${dentist.name}`);
log(`Date:    ${date}`);

const availUrl = `${BASE}/api/availability?date=${date}&serviceId=${service.id}&dentistId=${dentist.id}`;
const avail = await (await fetch(availUrl)).json();
log(`\nAvailability: ${avail.slots.length} slots; first = ${avail.slots[0]?.label}`);
if (!avail.slots.length) {
  log("No slots — aborting test.");
  process.exit(1);
}

const slot = avail.slots[0];

async function book(label) {
  const res = await fetch(`${BASE}/api/appointments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      patientName: "Test Patient",
      patientEmail: "test@example.com",
      patientPhone: "555-0100",
      notes: label,
      startISO: slot.startISO,
      serviceId: service.id,
      dentistId: dentist.id,
    }),
  });
  const body = await res.json();
  return { status: res.status, body };
}

const first = await book("first booking");
log(`\n[1] First booking  -> HTTP ${first.status} ${first.status === 201 ? "(created ✓)" : "(UNEXPECTED)"}`);
log(`    id=${first.body.id ?? "-"} status=${first.body.status ?? "-"}`);

const second = await book("duplicate booking");
log(`[2] Duplicate slot -> HTTP ${second.status} ${second.status === 409 ? "(rejected ✓)" : "(UNEXPECTED)"}`);
log(`    msg="${second.body.error ?? "-"}"`);

// The booked slot should now be gone from availability.
const avail2 = await (await fetch(availUrl)).json();
const stillThere = avail2.slots.some((s) => s.startISO === slot.startISO);
log(`[3] Slot removed from availability -> ${!stillThere ? "yes ✓" : "no (UNEXPECTED)"}`);
log(`    (${avail.slots.length} -> ${avail2.slots.length} slots)`);

// Validation check: bad email should 400.
const bad = await fetch(`${BASE}/api/appointments`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    patientName: "X",
    patientEmail: "not-an-email",
    patientPhone: "1",
    startISO: avail2.slots[0]?.startISO,
    serviceId: service.id,
    dentistId: dentist.id,
  }),
});
log(`[4] Invalid email  -> HTTP ${bad.status} ${bad.status === 400 ? "(rejected ✓)" : "(UNEXPECTED)"}`);

const pass =
  first.status === 201 &&
  second.status === 409 &&
  !stillThere &&
  bad.status === 400;
log(`\nRESULT: ${pass ? "ALL CHECKS PASSED ✓" : "SOME CHECKS FAILED ✗"}`);
process.exit(pass ? 0 : 1);
