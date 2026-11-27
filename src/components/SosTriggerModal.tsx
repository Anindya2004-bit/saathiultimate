'use client';

import { useEffect, useState, useRef } from 'react';
import { AlertTriangle, X, Volume2, VolumeX, PhoneCall, MessageSquare } from 'lucide-react';
import { sosAlarm } from '@/utils/sosAlarm';

interface SosTriggerModalProps {
  isOpen: boolean;
  countdownSeconds: number;
  primaryContactName?: string;
  totalContactsCount?: number;
  audibleAlertEnabled?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function SosTriggerModal({
  isOpen,
  countdownSeconds,
  primaryContactName,
  totalContactsCount = 0,
  audibleAlertEnabled = true,
  onCancel,
  onConfirm,
}: SosTriggerModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(countdownSeconds);
  const [alarmMuted, setAlarmMuted] = useState(false);
  const confirmedRef = useRef(false);

  // Start repeating alarm as soon as countdown modal opens
  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(countdownSeconds);
      setAlarmMuted(false);
      confirmedRef.current = false;
      return;
    }

    if (audibleAlertEnabled && !alarmMuted) {
      sosAlarm.start();
    } else {
      sosAlarm.stop();
    }
  }, [isOpen, countdownSeconds, audibleAlertEnabled, alarmMuted]);

  useEffect(() => {
    if (!isOpen) return;

    if (secondsLeft <= 0) {
      if (!confirmedRef.current) {
        confirmedRef.current = true;
        onConfirm();
      }
      return;
    }

    const timer = setTimeout(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [isOpen, secondsLeft, onConfirm]);

  const handleCancel = () => {
    sosAlarm.stop();
    onCancel();
  };

  const handleConfirmNow = () => {
    if (!confirmedRef.current) {
      confirmedRef.current = true;
      onConfirm();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sos-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 animate-pulse items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <h2 id="sos-modal-title" className="text-lg font-bold text-slate-900">
                Triggering SOS Dispatch
              </h2>
              <p className="text-xs text-slate-500">
                Repeating alarm active • Cancel anytime
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cancel SOS"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="my-5 flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50 py-5">
          <span className="text-5xl font-extrabold text-rose-600">
            {secondsLeft}
          </span>
          <span className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-rose-800">
            Seconds until automatic dispatch
          </span>

          {audibleAlertEnabled && (
            <button
              type="button"
              onClick={() => {
                if (alarmMuted) {
                  setAlarmMuted(false);
                  sosAlarm.start();
                } else {
                  setAlarmMuted(true);
                  sosAlarm.stop();
                }
              }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
            >
              {alarmMuted ? (
                <>
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>Resume Alarm</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5" />
                  <span>Stop Alarm</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="mb-5 space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
          <div className="flex items-center gap-2">
            <PhoneCall className="h-4 w-4 shrink-0 text-rose-600" />
            <span>
              <strong>Auto-Call Primary Only:</strong>{' '}
              {primaryContactName || 'No primary contact saved'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>SMS & WhatsApp Alerts:</strong> All {totalContactsCount} saved contact(s) with GPS location
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={handleCancel}
            className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel & Stop
          </button>
          <button
            type="button"
            onClick={handleConfirmNow}
            className="min-h-[48px] rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Trigger Now
          </button>
        </div>
      </div>
    </div>
  );
}
