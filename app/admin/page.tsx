import { prisma } from "@/lib/prisma";
import SiteHeader from "@/components/SiteHeader";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const dentists = await prisma.dentist.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="flex min-h-screen flex-col bg-slate-50/60">
      <SiteHeader />
      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Appointments dashboard
          </h1>
          <p className="mt-1 text-slate-500">
            View, search, and manage upcoming appointments.
          </p>

          <div className="mt-8">
            <AdminDashboard dentists={dentists} />
          </div>
        </div>
      </main>
    </div>
  );
}
