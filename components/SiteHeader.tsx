import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-lg font-bold text-white">
            B
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900">
            BrightSmile <span className="text-brand-600">Dental</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#services" className="hover:text-brand-700">
            Services
          </Link>
          <Link href="/#team" className="hover:text-brand-700">
            Our Dentists
          </Link>
          <Link href="/#why" className="hover:text-brand-700">
            Why Us
          </Link>
          <Link href="/admin" className="hover:text-brand-700">
            Admin
          </Link>
        </nav>

        <Link href="/book" className="btn-primary !px-5 !py-2 text-sm">
          Book Now
        </Link>
      </div>
    </header>
  );
}
