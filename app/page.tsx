import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { formatPrice, formatDuration } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [services, dentists] = await Promise.all([
    prisma.service.findMany({ orderBy: { priceCents: "asc" } }),
    prisma.dentist.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-50 to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
            <div>
              <span className="inline-flex items-center rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-700">
                Accepting new patients
              </span>
              <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
                A healthier smile,{" "}
                <span className="text-brand-600">booked in seconds.</span>
              </h1>
              <p className="mt-4 max-w-md text-lg text-slate-600">
                Modern, gentle dental care for the whole family. Pick a time
                that works for you and we’ll handle the rest — no phone calls,
                no waiting on hold.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/book" className="btn-primary">
                  Book an appointment
                </Link>
                <Link href="#services" className="btn-secondary">
                  Explore services
                </Link>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 text-center">
                <Stat value="20+" label="Years of care" />
                <Stat value="15k+" label="Happy patients" />
                <Stat value="4.9★" label="Average rating" />
              </dl>
            </div>

            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1606811841689-23dfddce3e95?w=900&q=80&auto=format&fit=crop"
                alt="Friendly dentist with a patient"
                className="aspect-[4/5] w-full rounded-3xl object-cover shadow-xl"
              />
              <div className="absolute -bottom-5 -left-5 hidden rounded-2xl bg-white p-4 shadow-lg sm:block">
                <p className="text-sm font-semibold text-slate-900">
                  Same-week availability
                </p>
                <p className="text-xs text-slate-500">
                  Most appointments within 3 days
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="mx-auto max-w-6xl px-4 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Our services
            </h2>
            <p className="mt-2 text-slate-500">
              Transparent pricing and clear durations — no surprises.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => (
              <div key={s.id} className="card flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-900">{s.name}</h3>
                  <span className="whitespace-nowrap font-semibold text-brand-700">
                    {formatPrice(s.priceCents)}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm text-slate-500">
                  {s.description}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    {formatDuration(s.durationMinutes)}
                  </span>
                  <Link
                    href="/book"
                    className="text-sm font-semibold text-brand-700 hover:text-brand-800"
                  >
                    Book →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Team */}
        <section id="team" className="bg-slate-50 py-16">
          <div className="mx-auto max-w-6xl px-4">
            <div className="text-center">
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Meet our dentists
              </h2>
              <p className="mt-2 text-slate-500">
                Experienced, friendly, and here for you.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {dentists.map((d) => (
                <div key={d.id} className="card text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={d.photoUrl}
                    alt={d.name}
                    className="mx-auto h-28 w-28 rounded-full object-cover"
                  />
                  <h3 className="mt-4 font-semibold text-slate-900">
                    {d.name}
                  </h3>
                  <p className="text-sm font-medium text-brand-700">
                    {d.title}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">{d.bio}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why us */}
        <section id="why" className="mx-auto max-w-6xl px-4 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Why patients choose us
            </h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Feature
              icon="🦷"
              title="Gentle care"
              text="Pain-free techniques and a calm, welcoming environment."
            />
            <Feature
              icon="📅"
              title="Easy booking"
              text="See live availability and reserve a slot in under a minute."
            />
            <Feature
              icon="💳"
              title="Clear pricing"
              text="Know the cost up front — most insurance plans accepted."
            />
            <Feature
              icon="⏱️"
              title="On time"
              text="We respect your schedule and rarely keep you waiting."
            />
          </div>
        </section>

        {/* Testimonials */}
        <section className="bg-brand-600 py-16 text-white">
          <div className="mx-auto max-w-6xl px-4">
            <h2 className="text-center text-3xl font-bold tracking-tight">
              Loved by our community
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <figure
                  key={t.name}
                  className="rounded-2xl bg-white/10 p-6 backdrop-blur"
                >
                  <blockquote className="text-sm leading-relaxed text-brand-50">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-4 text-sm font-semibold">
                    {t.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Ready for your brighter smile?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-slate-500">
            Booking online is the fastest way to get seen. Choose your service,
            dentist, and time — all in one place.
          </p>
          <Link href="/book" className="btn-primary mt-8">
            Book your appointment
          </Link>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="text-2xl font-bold text-slate-900">{value}</dt>
      <dd className="text-xs text-slate-500">{label}</dd>
    </div>
  );
}

function Feature({
  icon,
  title,
  text,
}: {
  icon: string;
  title: string;
  text: string;
}) {
  return (
    <div className="card">
      <div className="text-3xl">{icon}</div>
      <h3 className="mt-3 font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{text}</p>
    </div>
  );
}

const TESTIMONIALS = [
  {
    name: "Maria G.",
    quote:
      "Booking online was so easy and the team was incredibly gentle. Best dental experience I've had.",
  },
  {
    name: "David K.",
    quote:
      "I picked a Saturday slot in seconds. No phone tag, no waiting. Highly recommend.",
  },
  {
    name: "Aisha R.",
    quote:
      "Friendly staff, clear pricing, and they ran exactly on time. My whole family goes here now.",
  },
];
