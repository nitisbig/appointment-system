import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-100 bg-slate-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
              B
            </span>
            <span className="font-bold text-slate-900">BrightSmile Dental</span>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Gentle, modern dental care for the whole family.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Visit Us</h4>
          <p className="mt-3 text-sm text-slate-500">
            123 Riverside Ave
            <br />
            Suite 200
            <br />
            Springfield, USA
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Hours</h4>
          <ul className="mt-3 space-y-1 text-sm text-slate-500">
            <li>Mon–Wed: 9am – 5pm</li>
            <li>Thursday: 9am – 7pm</li>
            <li>Friday: 9am – 5pm</li>
            <li>Saturday: 9am – 1pm</li>
            <li>Sunday: Closed</li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">Get in touch</h4>
          <ul className="mt-3 space-y-1 text-sm text-slate-500">
            <li>(555) 012-3456</li>
            <li>hello@brightsmile.example</li>
          </ul>
          <Link href="/book" className="btn-primary mt-4 !px-5 !py-2 text-sm">
            Book an appointment
          </Link>
        </div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} BrightSmile Dental. Demo project.
      </div>
    </footer>
  );
}
