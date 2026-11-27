'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ShieldAlert,
  LayoutDashboard,
  Users,
  MapPin,
  Settings,
  Radio,
  VolumeX,
} from 'lucide-react';
import { useSafety } from '@/context/SafetyContext';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/contacts', label: 'Contacts', icon: Users },
  { href: '/location', label: 'Location', icon: MapPin },
  { href: '/session', label: 'Session', icon: Radio },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Navbar() {
  const pathname = usePathname();
  const { activeSession, isAlarmPlaying, stopAlarm } = useSafety();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              SAATHI
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Main Navigation">
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {href === '/session' && activeSession && (
                    <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {isAlarmPlaying && (
              <button
                type="button"
                onClick={stopAlarm}
                className="flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm hover:bg-amber-400"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Stop Alarm</span>
              </button>
            )}

            {activeSession ? (
              <Link
                href="/session"
                className="flex items-center gap-2 rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-rose-700"
              >
                <span className="h-2 w-2 rounded-full bg-white animate-pulse" />
                Session Active
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-200 md:hidden"
              >
                SOS Hub
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Mobile Navigation"
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white md:hidden"
      >
        <div className="grid grid-cols-5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors ${
                  isActive ? 'text-rose-600' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{label}</span>
                {href === '/session' && activeSession && (
                  <span className="absolute right-4 top-2 h-2 w-2 rounded-full bg-rose-600" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
