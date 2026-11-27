'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShieldAlert,
  Users,
  MapPin,
  Settings,
  CheckCircle2,
  AlertTriangle,
  PhoneCall,
  VolumeX,
} from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';
import { SosTriggerModal } from '@/components/SosTriggerModal';
import { getPrimaryContact } from '@/utils/emergencyDispatch';

export default function DashboardPage() {
  const router = useRouter();
  const {
    contacts,
    currentLocation,
    settings,
    activeSession,
    startEmergencySession,
    isAlarmPlaying,
    stopAlarm,
  } = useSafety();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const primaryContact = getPrimaryContact(contacts);

  const handleConfirmSos = useCallback(async () => {
    setIsModalOpen(false);
    await startEmergencySession();
    router.push('/session');
  }, [startEmergencySession, router]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Safety Dashboard</h1>
          <p className="text-sm text-slate-600">
            Monitor readiness status and initiate emergency SOS dispatch.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isAlarmPlaying && (
            <button
              type="button"
              onClick={stopAlarm}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-700"
            >
              <VolumeX className="h-4 w-4" />
              <span>Stop SOS Alarm</span>
            </button>
          )}
          {activeSession && (
            <Link
              href="/session"
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-rose-700"
            >
              Return to Active Session
            </Link>
          )}
        </div>
      </div>

      <section className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
        <button
          type="button"
          onClick={() => {
            if (activeSession) {
              router.push('/session');
            } else {
              setIsModalOpen(true);
            }
          }}
          aria-label="Activate Emergency SOS Session"
          className="group relative flex h-44 w-44 flex-col items-center justify-center rounded-full bg-rose-600 text-white shadow-xl shadow-rose-600/25 transition-transform active:scale-95 hover:bg-rose-700 sm:h-52 sm:w-52"
        >
          <span className="absolute inset-0 rounded-full border-4 border-rose-300/60 transition-transform group-hover:scale-105" />
          <ShieldAlert className="h-12 w-12 sm:h-14 sm:w-14" />
          <span className="mt-2 text-2xl font-extrabold tracking-wide sm:text-3xl">
            SOS
          </span>
          <span className="mt-1 text-xs font-medium text-rose-100">
            {activeSession ? 'View Session' : 'Tap to Trigger'}
          </span>
        </button>

        <p className="mt-6 max-w-md text-sm text-slate-600">
          Pressing <strong>SOS</strong> starts a repeating alarm and {settings.countdownSeconds}-second countdown, then automatically calls <strong>{primaryContact ? primaryContact.name : 'your primary contact'}</strong> and alerts all {contacts.length} saved contact(s) via SMS & WhatsApp with GPS.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <a
            href="tel:112"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100"
          >
            <PhoneCall className="h-4 w-4 text-rose-600" />
            <span>Open Phone Dialer (112)</span>
          </a>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/contacts"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Trusted Contacts</span>
            <Users className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-900">{contacts.length}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
              {primaryContact ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span>Primary (Auto-Call): {primaryContact.name}</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                  <span>No contacts configured yet</span>
                </>
              )}
            </p>
          </div>
        </Link>

        <Link
          href="/location"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">Location Status</span>
            <MapPin className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-4">
            <p className="text-lg font-bold text-slate-900">
              {currentLocation ? 'Coordinates Ready' : 'Auto-Capture Ready'}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {currentLocation
                ? `Accuracy ±${currentLocation.accuracy}m`
                : 'Included in SOS when permission granted'}
            </p>
          </div>
        </Link>

        <Link
          href="/settings"
          className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-slate-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">SOS Timer & Alarm</span>
            <Settings className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-4">
            <p className="text-2xl font-bold text-slate-900">
              {settings.countdownSeconds}s
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {settings.audibleAlertOnTrigger ? 'Repeating SOS Siren ON' : 'SOS Siren Muted'}
            </p>
          </div>
        </Link>
      </section>

      <SosTriggerModal
        isOpen={isModalOpen}
        countdownSeconds={settings.countdownSeconds}
        primaryContactName={primaryContact ? `${primaryContact.name} (${primaryContact.phone})` : undefined}
        totalContactsCount={contacts.length}
        audibleAlertEnabled={settings.audibleAlertOnTrigger}
        onCancel={() => setIsModalOpen(false)}
        onConfirm={handleConfirmSos}
      />
    </div>
  );
}
