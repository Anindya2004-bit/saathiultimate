'use client';

import { useState } from 'react';
import {
  Copy,
  Check,
  Share2,
  Trash2,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';

export default function LocationPage() {
  const {
    currentLocation,
    locationError,
    isFetchingLocation,
    requestExplicitLocation,
    clearLocation,
  } = useSafety();

  const [copied, setCopied] = useState(false);

  const mapsUrl = currentLocation
    ? `https://www.google.com/maps?q=${currentLocation.latitude},${currentLocation.longitude}`
    : '';

  const shareText = currentLocation
    ? `My current location via SAATHI: ${mapsUrl} (Accuracy: ±${currentLocation.accuracy}m)`
    : '';

  const handleCopy = async () => {
    if (!shareText) return;
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleNativeShare = async () => {
    if (!shareText || typeof navigator.share !== 'function') return;
    try {
      await navigator.share({
        title: 'My Current Location (SAATHI)',
        text: shareText,
        url: mapsUrl,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Location Sharing</h1>
        <p className="text-sm text-slate-600">
          Capture a one-time GPS snapshot to copy or share through your preferred messaging app.
        </p>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
        <Shield className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <p>
          <strong>Explicit Permission Only:</strong> SAATHI never tracks your location in the background. Your browser will ask for permission only when you tap the button below.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Current GPS Snapshot
            </h2>
            <p className="text-xs text-slate-500">
              {currentLocation
                ? `Last captured at ${new Date(currentLocation.timestamp).toLocaleTimeString()}`
                : 'No location data stored in memory'}
            </p>
          </div>

          <button
            type="button"
            onClick={requestExplicitLocation}
            disabled={isFetchingLocation}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 ${isFetchingLocation ? 'animate-spin' : ''}`}
            />
            <span>
              {isFetchingLocation
                ? 'Requesting GPS...'
                : currentLocation
                ? 'Refresh Location'
                : 'Capture Current Location'}
            </span>
          </button>
        </div>

        {locationError && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            {locationError}
          </div>
        )}

        {currentLocation && (
          <div className="mt-6 space-y-4 border-t border-slate-100 pt-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <span className="text-xs font-medium text-slate-500">Latitude</span>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                  {currentLocation.latitude.toFixed(6)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3.5">
                <span className="text-xs font-medium text-slate-500">Longitude</span>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                  {currentLocation.longitude.toFixed(6)}
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-slate-50 p-3.5 sm:col-span-1">
                <span className="text-xs font-medium text-slate-500">Accuracy</span>
                <p className="mt-1 font-mono text-sm font-bold text-slate-900">
                  ±{currentLocation.accuracy} meters
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <span className="text-xs font-semibold uppercase text-slate-500">
                Shareable Map Link
              </span>
              <p className="mt-1 break-all font-mono text-xs text-slate-800">
                {mapsUrl}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? 'Copied to Clipboard' : 'Copy Link & Coordinates'}</span>
              </button>

              {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Share2 className="h-4 w-4" />
                  <span>Share via App</span>
                </button>
              )}

              <button
                type="button"
                onClick={clearLocation}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                <Trash2 className="h-4 w-4" />
                <span>Clear Snapshot</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
