import Link from 'next/link';
import {
  ShieldCheck,
  MapPin,
  Users,
  Lock,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="space-y-12 py-4 md:py-10">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 md:p-14">
        <div className="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700">
          <ShieldCheck className="h-4 w-4" />
          <span>Privacy-First Personal Safety Companion</span>
        </div>

        <h1 className="mt-5 max-w-2xl text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Calm, structured preparedness when every second counts.
        </h1>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          SAATHI organizes your trusted contacts, explicit GPS coordinates, and emergency response checklist into one fast, accessible interface—with zero background surveillance and full user control.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-rose-700"
          >
            <span>Open Safety Dashboard</span>
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link
            href="/contacts"
            className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <span>Set Up Trusted Contacts</span>
          </Link>
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            One-Tap SOS Session
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Launch a distraction-free emergency workspace with a configurable countdown timer and instant access to your status card.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
            <MapPin className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Consent-First Location
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Coordinates are fetched only when you explicitly request them. Generate a shareable map link to paste into any app you choose.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Transparent by Design
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            No hidden background tracking, no simulated SMS alerts, and no unexpected auto-dialing. You stay in complete command.
          </p>
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
        <div>
          <h2 className="text-lg font-bold">Ready to configure your safety profile?</h2>
          <p className="mt-1 text-sm text-slate-300">
            Add at least one emergency contact and customize your SOS countdown in under a minute.
          </p>
        </div>
        <Link
          href="/settings"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-100"
        >
          <Users className="h-4 w-4" />
          <span>Configure Preferences</span>
        </Link>
      </section>
    </div>
  );
}
