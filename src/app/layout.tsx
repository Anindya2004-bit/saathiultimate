import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SafetyProvider } from '@/context/SafetyContext';
import { Navbar } from '@/components/Navbar';

export const metadata: Metadata = {
  title: 'SAATHI | Personal Safety & Emergency Companion',
  description:
    'Privacy-first personal safety companion for emergency readiness, trusted contacts, and explicit location sharing.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#e11d48',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <SafetyProvider>
          <Navbar />
          <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 md:pb-12">
            {children}
          </main>
        </SafetyProvider>
      </body>
    </html>
  );
}
