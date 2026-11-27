import { EmergencyContact, SharedLocation } from '@/types/safety';

/**
 * Strips spaces, dashes, and parentheses while preserving a leading '+'.
 */
export function sanitizePhoneNumber(phone: string): string {
  const trimmed = phone.trim();
  const hasPlus = trimmed.startsWith('+');
  const digits = trimmed.replace(/\D/g, '');
  return hasPlus ? `+${digits}` : digits;
}

/**
 * Formats a phone number for WhatsApp wa.me links (digits only, defaults to India +91 for 10-digit numbers).
 */
export function formatWhatsAppNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}

/**
 * Builds the emergency message including GPS Google Maps URL when available.
 */
export function buildEmergencyAlertMessage(
  sessionId: string,
  note: string,
  location: SharedLocation | null
): string {
  const locationLine = location
    ? `Live GPS Location: https://www.google.com/maps?q=${location.latitude},${location.longitude} (Accuracy: ±${location.accuracy}m)`
    : 'GPS Location: Not available (permission denied or unavailable)';

  return [
    `🚨 SOS EMERGENCY ALERT [SAATHI - ${sessionId}]`,
    note.trim() || 'I need immediate help!',
    locationLine,
  ].join('\n');
}

/**
 * Returns the primary contact (explicitly marked primary, or fallback to first saved contact).
 */
export function getPrimaryContact(contacts: EmergencyContact[]): EmergencyContact | undefined {
  return contacts.find((c) => c.isPrimary) || contacts[0];
}

/**
 * Initiates an automatic tel: call intent to the primary contact ONLY.
 */
export function triggerPrimaryContactCall(primaryContact: EmergencyContact | undefined): boolean {
  if (!primaryContact || typeof window === 'undefined') return false;
  const cleanPhone = sanitizePhoneNumber(primaryContact.phone);
  if (!cleanPhone) return false;

  const anchor = document.createElement('a');
  anchor.href = `tel:${cleanPhone}`;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return true;
}

/**
 * Builds a multi-recipient SMS URI (`sms:num1,num2?body=...`) for all saved contacts.
 */
export function buildBulkSmsUri(contacts: EmergencyContact[], message: string): string | null {
  const numbers = contacts
    .map((c) => sanitizePhoneNumber(c.phone))
    .filter(Boolean);

  if (numbers.length === 0) return null;

  const isApple =
    typeof navigator !== 'undefined' && /iPad|iPhone|iPod/.test(navigator.userAgent);
  const separator = isApple ? '&' : '?';
  return `sms:${numbers.join(',')}${separator}body=${encodeURIComponent(message)}`;
}

/**
 * Triggers the native SMS composer pre-filled with all saved contacts and the SOS message.
 */
export function triggerBulkSmsAlert(contacts: EmergencyContact[], message: string): boolean {
  const uri = buildBulkSmsUri(contacts, message);
  if (!uri || typeof window === 'undefined') return false;

  const anchor = document.createElement('a');
  anchor.href = uri;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  return true;
}

/**
 * Builds individual WhatsApp links for every saved contact.
 */
export function buildWhatsAppLinks(
  contacts: EmergencyContact[],
  message: string
): Array<{ contact: EmergencyContact; url: string }> {
  return contacts
    .map((contact) => {
      const waNumber = formatWhatsAppNumber(contact.phone);
      if (!waNumber) return null;
      return {
        contact,
        url: `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`,
      };
    })
    .filter((item): item is { contact: EmergencyContact; url: string } => item !== null);
}

/**
 * Opens WhatsApp alert tabs for all saved contacts.
 */
export function triggerAllWhatsAppAlerts(
  contacts: EmergencyContact[],
  message: string
): { openedCount: number; blockedCount: number } {
  if (typeof window === 'undefined') return { openedCount: 0, blockedCount: 0 };
  const links = buildWhatsAppLinks(contacts, message);
  let openedCount = 0;
  let blockedCount = 0;

  links.forEach(({ url }) => {
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (win) {
      openedCount += 1;
    } else {
      blockedCount += 1;
    }
  });

  return { openedCount, blockedCount };
}
