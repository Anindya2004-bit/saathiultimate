'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  EmergencyContact,
  EmergencySession,
  EmergencySettings,
  SharedLocation,
} from '@/types/safety';
import {
  buildEmergencyAlertMessage,
  getPrimaryContact,
  triggerAllWhatsAppAlerts,
  triggerBulkSmsAlert,
  triggerPrimaryContactCall,
} from '@/utils/emergencyDispatch';
import { sosAlarm } from '@/utils/sosAlarm';

interface SafetyContextType {
  contacts: EmergencyContact[];
  addContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  removeContact: (id: string) => void;
  setPrimaryContact: (id: string) => void;
  settings: EmergencySettings;
  updateSettings: (partial: Partial<EmergencySettings>) => void;
  currentLocation: SharedLocation | null;
  locationError: string | null;
  isFetchingLocation: boolean;
  requestExplicitLocation: () => Promise<SharedLocation | null>;
  clearLocation: () => void;
  activeSession: EmergencySession | null;
  startEmergencySession: () => Promise<void>;
  endEmergencySession: () => void;
  updateSessionNotes: (notes: string) => void;
  isAlarmPlaying: boolean;
  startAlarm: () => void;
  stopAlarm: () => void;
  dispatchStatus: {
    primaryCalled: boolean;
    smsTriggered: boolean;
    whatsappOpened: number;
    whatsappBlocked: number;
  };
}

const defaultSettings: EmergencySettings = {
  countdownSeconds: 5,
  autoShareLocationOnSession: true,
  highContrastMode: false,
  audibleAlertOnTrigger: true,
  customEmergencyNote: 'EMERGENCY! I need immediate assistance. Check my live GPS location.',
};

const SafetyContext = createContext<SafetyContextType | undefined>(undefined);

export function SafetyProvider({ children }: { children: React.ReactNode }) {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [settings, setSettings] = useState<EmergencySettings>(defaultSettings);
  const [currentLocation, setCurrentLocation] = useState<SharedLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [activeSession, setActiveSession] = useState<EmergencySession | null>(null);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  const [dispatchStatus, setDispatchStatus] = useState({
    primaryCalled: false,
    smsTriggered: false,
    whatsappOpened: 0,
    whatsappBlocked: 0,
  });
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedContacts = localStorage.getItem('saathi_contacts');
      const savedSettings = localStorage.getItem('saathi_settings');
      const savedSession = localStorage.getItem('saathi_session');

      if (savedContacts) setContacts(JSON.parse(savedContacts));
      if (savedSettings) setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
      if (savedSession) setActiveSession(JSON.parse(savedSession));
    } catch {
      // Ignore storage read errors in restricted environments
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('saathi_contacts', JSON.stringify(contacts));
    } catch {
      /* Storage may be disabled or full. */
    }
  }, [contacts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem('saathi_settings', JSON.stringify(settings));
    } catch {
      /* Storage may be disabled or full. */
    }
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (activeSession) {
      try {
        localStorage.setItem('saathi_session', JSON.stringify(activeSession));
      } catch {
        /* Storage may be disabled or full. */
      }
    } else {
      try {
        localStorage.removeItem('saathi_session');
      } catch {
        /* Storage may be disabled. */
      }
    }
  }, [activeSession, hydrated]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      sosAlarm.stop();
    };
  }, []);

  const startAlarm = useCallback(() => {
    const started = sosAlarm.start();
    setIsAlarmPlaying(started);
  }, []);

  const stopAlarm = useCallback(() => {
    sosAlarm.stop();
    setIsAlarmPlaying(false);
  }, []);

  const addContact = (contact: Omit<EmergencyContact, 'id'>) => {
    if (contacts.length >= 3) return;
    const newContact: EmergencyContact = {
      ...contact,
      id: crypto.randomUUID(),
      isPrimary: contacts.length === 0 ? true : contact.isPrimary,
    };
    setContacts((prev) =>
      newContact.isPrimary
        ? [...prev.map((c) => ({ ...c, isPrimary: false })), newContact]
        : [...prev, newContact]
    );
  };

  const removeContact = (id: string) => {
    setContacts((prev) => {
      const filtered = prev.filter((c) => c.id !== id);
      if (filtered.length > 0 && !filtered.some((c) => c.isPrimary)) {
        filtered[0] = { ...filtered[0], isPrimary: true };
      }
      return filtered;
    });
  };

  const setPrimaryContact = (id: string) => {
    setContacts((prev) =>
      prev.map((c) => ({ ...c, isPrimary: c.id === id }))
    );
  };

  const updateSettings = (partial: Partial<EmergencySettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const requestExplicitLocation = (): Promise<SharedLocation | null> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('geolocation' in navigator)) {
        setLocationError('Geolocation is not supported by your browser.');
        resolve(null);
        return;
      }

      setIsFetchingLocation(true);
      setLocationError(null);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc: SharedLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: Math.round(position.coords.accuracy),
            timestamp: new Date().toISOString(),
          };
          setCurrentLocation(loc);
          setIsFetchingLocation(false);
          resolve(loc);
        },
        (error) => {
          let message = 'Unable to retrieve location.';
          if (error.code === error.PERMISSION_DENIED) {
            message =
              'Location permission denied. Enable GPS access in browser settings to share coordinates.';
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            message = 'Location information is currently unavailable.';
          } else if (error.code === error.TIMEOUT) {
            message = 'Location request timed out. Please try again.';
          }
          setLocationError(message);
          setIsFetchingLocation(false);
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  const clearLocation = () => {
    setCurrentLocation(null);
    setLocationError(null);
  };

  const startEmergencySession = async () => {
    // 1. Start repeating SOS alarm immediately if enabled
    if (settings.audibleAlertOnTrigger) {
      startAlarm();
    }

    // 2. Capture fresh GPS location if permission granted / enabled
    let loc = currentLocation;
    if (settings.autoShareLocationOnSession) {
      const freshLoc = await requestExplicitLocation();
      if (freshLoc) {
        loc = freshLoc;
      }
    }

    const sessionId = `SES-${Date.now().toString().slice(-6)}`;
    const alertMessage = buildEmergencyAlertMessage(
      sessionId,
      settings.customEmergencyNote,
      loc
    );

    // 3. Automatic call to PRIMARY contact only
    const primary = getPrimaryContact(contacts);
    const primaryCalled = triggerPrimaryContactCall(primary);

    // 4. SMS & WhatsApp alerts to ALL saved contacts
    const smsTriggered = triggerBulkSmsAlert(contacts, alertMessage);
    const waResult = triggerAllWhatsAppAlerts(contacts, alertMessage);

    setDispatchStatus({
      primaryCalled,
      smsTriggered,
      whatsappOpened: waResult.openedCount,
      whatsappBlocked: waResult.blockedCount,
    });

    const newSession: EmergencySession = {
      id: sessionId,
      startedAt: new Date().toISOString(),
      status: 'active',
      sharedLocation: loc,
      notes: settings.customEmergencyNote,
      primaryCallTriggered: primaryCalled,
      alertMessage,
    };

    setActiveSession(newSession);
  };

  const endEmergencySession = () => {
    stopAlarm();
    setActiveSession(null);
    setDispatchStatus({
      primaryCalled: false,
      smsTriggered: false,
      whatsappOpened: 0,
      whatsappBlocked: 0,
    });
  };

  const updateSessionNotes = (notes: string) => {
    setActiveSession((prev) => (prev ? { ...prev, notes } : null));
  };

  return (
    <SafetyContext.Provider
      value={{
        contacts,
        addContact,
        removeContact,
        setPrimaryContact,
        settings,
        updateSettings,
        currentLocation,
        locationError,
        isFetchingLocation,
        requestExplicitLocation,
        clearLocation,
        activeSession,
        startEmergencySession,
        endEmergencySession,
        updateSessionNotes,
        isAlarmPlaying,
        startAlarm,
        stopAlarm,
        dispatchStatus,
      }}
    >
      {children}
    </SafetyContext.Provider>
  );
}

export function useSafety() {
  const ctx = useContext(SafetyContext);
  if (!ctx) throw new Error('useSafety must be used within a SafetyProvider');
  return ctx;
}
