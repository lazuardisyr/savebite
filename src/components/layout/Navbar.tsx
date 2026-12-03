'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n/context';

interface NavUser {
  id: string;
  name: string;
  email: string;
  role: 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN';
}

export function Navbar() {
  const { locale, setLocale, t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'DELETE' });
    setUser(null);
    router.push('/');
    router.refresh();
  };

  const navLinks = [
    { href: '/', label: t.nav.home },
    { href: '/donor', label: t.nav.donor },
    { href: '/recipient', label: t.nav.recipient },
    { href: '/courier', label: t.nav.courier },
    { href: '/dsa-lab', label: t.nav.dsaLab },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-stone bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/images/savebite-icon.svg"
              alt=""
              width={32}
              height={32}
              priority
              className="h-8 w-8 shrink-0 rounded-md"
            />
            <span className="flex items-baseline gap-2">
              <span className="font-serif text-xl font-bold tracking-tight text-foreground">
                {t.brand}
              </span>
              <span className="hidden text-xs font-medium text-foreground/60 sm:inline">
                {t.tagline}
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-terracotta text-white'
                      : 'text-foreground/75 hover:bg-background hover:text-foreground'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="hidden items-center gap-2 rounded-md border border-stone bg-background px-2.5 py-1 text-xs sm:flex">
              <span className="font-semibold text-foreground">{user.name}</span>
              <span className="rounded bg-ochre/15 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ochre">
                {user.role}
              </span>
            </div>
          )}

          <div
            className="flex items-center rounded-md border border-stone bg-background p-0.5 text-xs font-semibold"
            role="group"
            aria-label="Language switcher"
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              className={`rounded px-2 py-1 transition-colors ${
                locale === 'en' ? 'bg-foreground text-white' : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('id')}
              className={`rounded px-2 py-1 transition-colors ${
                locale === 'id' ? 'bg-foreground text-white' : 'text-foreground/70 hover:text-foreground'
              }`}
            >
              ID
            </button>
          </div>

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-stone px-2.5 py-1.5 text-xs font-medium text-foreground/80 transition-colors hover:border-terracotta hover:text-terracotta"
            >
              {t.nav.logout}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
