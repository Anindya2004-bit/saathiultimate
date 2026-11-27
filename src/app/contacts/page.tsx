'use client';

import { useState } from 'react';
import { UserPlus, Trash2, Star, Phone, Users } from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';

export default function ContactsPage() {
  const { contacts, addContact, removeContact, setPrimaryContact } = useSafety();

  const [name, setName] = useState('');
  const [relationship, setRelationship] = useState('');
  const [phone, setPhone] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contacts.length >= 3) {
      setError('You can save up to three trusted contacts. Remove one before adding another.');
      return;
    }
    if (!name.trim() || !phone.trim()) {
      setError('Please enter both a contact name and phone number.');
      return;
    }

    addContact({
      name: name.trim(),
      relationship: relationship.trim() || 'Trusted Contact',
      phone: phone.trim(),
      isPrimary,
    });

    setName('');
    setRelationship('');
    setPhone('');
    setIsPrimary(false);
    setError('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Emergency Contacts</h1>
        <p className="text-sm text-slate-600">
          Store up to three trusted contacts locally on this device for quick dialing and message preparation during an emergency.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <UserPlus className="h-5 w-5 text-rose-600" />
          <span>Add Trusted Contact</span>
        </h2>

        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="contact-name" className="block text-xs font-semibold uppercase text-slate-600">
              Full Name *
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ananya Sharma"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="contact-rel" className="block text-xs font-semibold uppercase text-slate-600">
              Relationship
            </label>
            <input
              id="contact-rel"
              type="text"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              placeholder="e.g., Sister, Roommate"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label htmlFor="contact-phone" className="block text-xs font-semibold uppercase text-slate-600">
              Phone Number *
            </label>
            <input
              id="contact-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g., +91 98765 43210"
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={isPrimary}
              onChange={(e) => setIsPrimary(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-600"
            />
            <span>Set as Primary Emergency Contact</span>
          </label>

          <button
            type="submit"
            disabled={contacts.length >= 3}
            className="min-h-[46px] disabled:cursor-not-allowed disabled:opacity-50 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Save Contact
          </button>
        </div>
      </form>

      <section className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          Saved Contacts ({contacts.length})
        </h2>

        {contacts.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <Users className="h-10 w-10 text-slate-400" />
            <p className="mt-3 text-sm font-semibold text-slate-800">
              No emergency contacts added yet
            </p>
            <p className="mt-1 max-w-sm text-xs text-slate-500">
              Add family members, friends, or neighbors above so their numbers are immediately accessible during an emergency session.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {contacts.map((contact) => (
              <div
                key={contact.id}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{contact.name}</span>
                    {contact.isPrimary && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{contact.relationship}</p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {contact.phone}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${contact.phone}`}
                    aria-label={`Call ${contact.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                  >
                    <Phone className="h-5 w-5" />
                  </a>
                  {!contact.isPrimary && (
                    <button
                      type="button"
                      onClick={() => setPrimaryContact(contact.id)}
                      title="Make Primary"
                      aria-label={`Set ${contact.name} as primary`}
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-amber-600"
                    >
                      <Star className="h-5 w-5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeContact(contact.id)}
                    title="Remove Contact"
                    aria-label={`Remove ${contact.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
