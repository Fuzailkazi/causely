'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getUserContext, UserContext } from '@/lib/user-context';

const NAV_LINKS = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/history',   label: 'History'   },
  { href: '/compare',   label: 'Compare'   },
];

export function AppHeader() {
  const pathname = usePathname();
  const [context, setContext] = useState<UserContext | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setContext(getUserContext());
    setMounted(true);
  }, []);

  // Render a placeholder with the same height on both server and initial client render
  // to avoid hydration mismatch. Once mounted we either show the real header or nothing.
  if (!mounted) {
    return <div className="h-14 bg-white border-b border-slate-200 sticky top-0 z-50" />;
  }

  if (pathname === '/onboarding' || !context) return null;

  const initials = context.company.slice(0, 2).toUpperCase();

  return (
    <header className="bg-white border-b border-slate-200 px-4 sticky top-0 z-50">
      <div className="max-w-5xl mx-auto flex items-center justify-between h-14">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
            <path d="M9 1L10.5 7.5L17 9L10.5 10.5L9 17L7.5 10.5L1 9L7.5 7.5L9 1Z" fill="#4F46E5" />
          </svg>
          <span className="font-semibold text-slate-900">Causely</span>
        </Link>

        {/* Nav */}
        <nav className="hidden sm:flex items-center gap-6">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`text-sm transition-colors ${
                pathname === href || pathname.startsWith(href + '/')
                  ? 'text-indigo-600 font-medium'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* Avatar → settings */}
        <Link
          href="/settings"
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors"
          title="Settings"
        >
          <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-semibold">
            {initials}
          </div>
          <span className="hidden sm:inline text-xs text-slate-400">{context.company}</span>
        </Link>
      </div>
    </header>
  );
}
