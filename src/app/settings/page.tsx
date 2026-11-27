'use client';

import { useState } from 'react';
import { Settings, Check } from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';

export default function SettingsPage() {
  const { settings, updateSettings } = useSafety();
  const [savedToast, setSavedToast] = useState(false);

  const triggerSavedFeedback = () => {
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Emergency Settings</h1>
          <p className="text-sm text-slate-600">
            Customize your SOS countdown, repeating siren alarm, default status note, and GPS behavior.
          </p>
        </div>
        {savedToast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            Saved
          </span>
        )}
      </div>

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <label
            htmlFor="countdown-select"
            className="block text-sm font-bold text-slate-900"
          >
            SOS Confirmation Countdown
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Prevents accidental triggers while keeping emergency activation rapid.
          </p>
          <select
            id="countdown-select"
            value={settings.countdownSeconds}
            onChange={(e) => {
              updateSettings({ countdownSeconds: Number(e.target.value) });
              triggerSavedFeedback();
            }}
            className="mt-2 min-h-[44px] w-full max-w-xs rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900"
          >
            <option value={3}>3 seconds</option>
            <option value={5}>5 seconds (Recommended)</option>
            <option value={10}>10 seconds</option>
          </select>
        </div>

        <hr className="border-slate-100" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Repeating SOS Siren Alarm
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Plays a continuous two-tone emergency alarm when SOS is triggered until you tap Stop Alarm.
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Repeating SOS Siren Alarm"
            checked={settings.audibleAlertOnTrigger}
            onChange={(e) => {
              updateSettings({ audibleAlertOnTrigger: e.target.checked });
              triggerSavedFeedback();
            }}
            className="mt-1 h-5 w-5 rounded border-slate-300 text-rose-600"
          />
        </div>

        <hr className="border-slate-100" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-slate-900">
              Include GPS Location on SOS Trigger
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              Automatically captures your GPS coordinates (when browser permission is granted) and embeds a Google Maps link in SMS & WhatsApp alerts.
            </p>
          </div>
          <input
            type="checkbox"
            aria-label="Include GPS Location on SOS Trigger"
            checked={settings.autoShareLocationOnSession}
            onChange={(e) => {
              updateSettings({ autoShareLocationOnSession: e.target.checked });
              triggerSavedFeedback();
            }}
            className="mt-1 h-5 w-5 rounded border-slate-300 text-rose-600"
          />
        </div>

        <hr className="border-slate-100" />

        <div>
          <label
            htmlFor="default-note"
            className="block text-sm font-bold text-slate-900"
          >
            Default Emergency Status Note
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Sent automatically in SMS and WhatsApp alerts alongside your GPS link.
          </p>
          <textarea
            id="default-note"
            rows={3}
            value={settings.customEmergencyNote}
            onChange={(e) => {
              updateSettings({ customEmergencyNote: e.target.value });
              triggerSavedFeedback();
            }}
            className="mt-2 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900"
          />
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-slate-200">
        <div className="flex items-center gap-2 text-white">
          <Settings className="h-5 w-5 text-rose-400" />
          <h2 className="text-sm font-bold uppercase tracking-wider">
            Local Run & Dependency Verification
          </h2>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 font-mono text-xs text-slate-300">
{`npm install
npm run typecheck
npm run lint
npm run build
npm run dev   # Runs at http://localhost:3000`}
        </pre>
      </div>
    </div>
  );
}
