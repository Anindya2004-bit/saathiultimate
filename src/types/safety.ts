export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
}

export interface SharedLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

export interface EmergencySettings {
  countdownSeconds: number;
  autoShareLocationOnSession: boolean;
  highContrastMode: boolean;
  audibleAlertOnTrigger: boolean;
  customEmergencyNote: string;
}

export interface EmergencySession {
  id: string;
  startedAt: string;
  status: 'active' | 'resolved';
  sharedLocation: SharedLocation | null;
  notes: string;
  primaryCallTriggered?: boolean;
  alertMessage?: string;
}
