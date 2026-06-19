import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import BookingFlow from "@/components/booking/BookingFlow";

export const dynamic = "force-dynamic";

export default async function BookPage() {
  const [services, dentists] = await Promise.all([
    prisma.service.findMany({ orderBy: { priceCents: "asc" } }),
    prisma.dentist.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-slate-50/60 py-10">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-6">
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 hover:text-brand-700"
            >
              ← Back to home
            </Link>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Book your appointment
            </h1>
            <p className="mt-1 text-slate-500">
              It only takes a minute — no account needed.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 shadow-sm sm:p-10">
            <BookingFlow services={services} dentists={dentists} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
