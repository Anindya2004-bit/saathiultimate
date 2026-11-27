'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Radio,
  PhoneCall,
  Copy,
  Check,
  MapPin,
  CheckCircle,
  ShieldAlert,
  Volume2,
  VolumeX,
  MessageSquare,
  ExternalLink,
  Star,
} from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';
import {
  buildEmergencyAlertMessage,
  buildWhatsAppLinks,
  getPrimaryContact,
  triggerAllWhatsAppAlerts,
  triggerBulkSmsAlert,
  triggerPrimaryContactCall,
} from '@/utils/emergencyDispatch';

export default function SessionPage() {
  const {
    activeSession,
    startEmergencySession,
    endEmergencySession,
    updateSessionNotes,
    contacts,
    currentLocation,
    requestExplicitLocation,
    isFetchingLocation,
    isAlarmPlaying,
    startAlarm,
    stopAlarm,
    dispatchStatus,
  } = useSafety();

  const [copiedMessage, setCopiedMessage] = useState(false);

  if (!activeSession) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
          <Radio className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          No Active Emergency Session
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-600">
          When you trigger SOS from the dashboard—or start a session manually below—your active response workspace appears here.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={startEmergencySession}
            className="min-h-[48px] rounded-xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Start Emergency Session
          </button>
          <Link
            href="/dashboard"
            className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const activeLoc = currentLocation || activeSession.sharedLocation;
  const primaryContact = getPrimaryContact(contacts);
  const composedAlertText = buildEmergencyAlertMessage(
    activeSession.id,
    activeSession.notes,
    activeLoc
  );
  const whatsappLinks = buildWhatsAppLinks(contacts, composedAlertText);

  const handleCopyAlert = async () => {
    await navigator.clipboard.writeText(composedAlertText);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-600 p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-8 w-8 shrink-0" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-100">
                Session {activeSession.id}
              </span>
              <span className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-semibold">
                ACTIVE
              </span>
            </div>
            <h1 className="text-xl font-extrabold">Emergency Response Workspace</h1>
            <p className="text-xs text-rose-100">
              Started at {new Date(activeSession.startedAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAlarmPlaying ? (
            <button
              type="button"
              onClick={stopAlarm}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-sm hover:bg-amber-300"
            >
              <VolumeX className="h-4 w-4" />
              <span>Stop Alarm</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startAlarm}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-rose-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-900"
            >
              <Volume2 className="h-4 w-4" />
              <span>Start Alarm</span>
            </button>
          )}

          <button
            type="button"
            onClick={endEmergencySession}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50"
          >
            <CheckCircle className="h-4 w-4" />
            <span>Mark Safe & End</span>
          </button>
        </div>
      </div>

      {/* Automated Dispatch Summary Banner */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-950">
        <p className="font-bold text-emerald-900">Automated SOS Dispatch Summary:</p>
        <ul className="mt-1.5 space-y-1">
          <li>
            • <strong>Primary Contact Call:</strong>{' '}
            {primaryContact
              ? `${dispatchStatus.primaryCalled ? 'Initiated call to' : 'Ready to call'} ${primaryContact.name} (${primaryContact.phone}) ONLY.`
              : 'No primary contact saved.'}
          </li>
          <li>
            • <strong>SMS & WhatsApp Broadcast:</strong>{' '}
            {contacts.length > 0
              ? `Prepared for all ${contacts.length} saved contact(s) (${dispatchStatus.whatsappOpened} WhatsApp tab(s) opened${
                  dispatchStatus.whatsappBlocked > 0
                    ? `, ${dispatchStatus.whatsappBlocked} blocked by browser pop-up blocker — use individual buttons below`
                    : ''
                }).`
              : 'No saved contacts found.'}
          </li>
          <li>
            • <strong>GPS Location:</strong>{' '}
            {activeLoc
              ? `Attached (${activeLoc.latitude.toFixed(5)}, ${activeLoc.longitude.toFixed(5)})`
              : 'Not available (grant browser location permission to include coordinates).'}
          </li>
        </ul>
      </div>

      {/* Quick Re-Trigger Dispatch Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">
          Emergency Call & Multi-Contact Broadcast
        </h2>
        <p className="text-xs text-slate-500">
          Re-trigger automatic call to your primary contact or broadcast SMS & WhatsApp alerts to all saved contacts.
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          {primaryContact && (
            <button
              type="button"
              onClick={() => triggerPrimaryContactCall(primaryContact)}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
            >
              <PhoneCall className="h-4 w-4" />
              <span>Call Primary ({primaryContact.name})</span>
            </button>
          )}

          {contacts.length > 0 && (
            <>
              <button
                type="button"
                onClick={() => triggerBulkSmsAlert(contacts, composedAlertText)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Send SMS to All ({contacts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => triggerAllWhatsAppAlerts(contacts, composedAlertText)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <ExternalLink className="h-4 w-4" />
                <span>Open WhatsApp for All ({contacts.length})</span>
              </button>
            </>
          )}
        </div>

        {whatsappLinks.length > 0 && (
          <div className="mt-4 border-t border-slate-100 pt-4">
            <p className="text-xs font-semibold text-slate-700">
              Individual WhatsApp Alert Links (if pop-ups were blocked):
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {whatsappLinks.map(({ contact, url }) => (
                <a
                  key={contact.id}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                >
                  <span>WhatsApp {contact.name}</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="session-notes"
          className="block text-sm font-bold text-slate-900"
        >
          Emergency Status Message (Includes GPS when granted)
        </label>
        <textarea
          id="session-notes"
          rows={3}
          value={activeSession.notes}
          onChange={(e) => updateSessionNotes(e.target.value)}
          className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-3.5">
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <MapPin className="h-4 w-4 text-rose-600" />
            <span>
              {activeLoc
                ? `GPS Attached: ${activeLoc.latitude.toFixed(5)}, ${activeLoc.longitude.toFixed(5)} (±${activeLoc.accuracy}m)`
                : 'No GPS coordinates attached yet'}
            </span>
          </div>
          <button
            type="button"
            onClick={requestExplicitLocation}
            disabled={isFetchingLocation}
            className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-300"
          >
            {isFetchingLocation ? 'Locating...' : activeLoc ? 'Refresh GPS' : 'Attach GPS'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleCopyAlert}
          className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 sm:w-auto"
        >
          {copiedMessage ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" />
              <span>Copied Full Alert Message</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              <span>Copy Emergency Status & Location</span>
            </>
          )}
        </button>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Direct Call Actions</h2>
        <p className="text-xs text-slate-500">
          Primary contact is dialed automatically on SOS trigger; tap any contact below to dial manually.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <a
            href="tel:112"
            className="flex min-h-[54px] items-center justify-between rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-900 hover:bg-rose-100"
          >
            <div>
              <p className="text-sm font-bold">National Emergency Helpline</p>
              <p className="text-xs text-rose-700">112</p>
            </div>
            <PhoneCall className="h-5 w-5 text-rose-600" />
          </a>

          {contacts.map((c) => (
            <a
              key={c.id}
              href={`tel:${c.phone}`}
              className="flex min-h-[54px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 hover:bg-slate-100"
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-sm font-bold">{c.name}</p>
                  {c.isPrimary && (
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                      Primary
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  {c.relationship} • {c.phone}
                </p>
              </div>
              <PhoneCall className="h-5 w-5 text-emerald-600" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
