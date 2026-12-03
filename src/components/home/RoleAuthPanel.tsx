'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useI18n } from '@/lib/i18n/context';
import { Icon, type IconName } from '@/components/ui/Icon';

type Role = 'DONOR' | 'RECIPIENT' | 'COURIER_ADMIN';

interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

const ROLE_ORDER: Role[] = ['DONOR', 'RECIPIENT', 'COURIER_ADMIN'];

const ROLE_ICONS: Record<Role, IconName> = {
  DONOR: 'restaurant',
  RECIPIENT: 'home',
  COURIER_ADMIN: 'truck',
};

const ROLE_TARGETS: Record<Role, string> = {
  DONOR: '/donor',
  RECIPIENT: '/recipient',
  COURIER_ADMIN: '/courier',
};

export function RoleAuthPanel() {
  const { t } = useI18n();
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>('DONOR');
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((response) => response.json())
      .then((data) => setUser(data.user ?? null))
      .catch(() => setUser(null));
  }, []);

  const goToRole = (role: Role) => {
    router.push(ROLE_TARGETS[role]);
    router.refresh();
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ demoRole: selectedRole }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t.common.error);
      setUser(data.user);
      goToRole(selectedRole);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { email, password }
          : { name, email, password, role: selectedRole };
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || t.common.error);
      setUser(data.user);
      goToRole(data.user.role as Role);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.common.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[520px]">
      <div className="rounded-2xl border border-stone bg-surface p-6 shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)] sm:p-8">
        <Image
          src="/images/savebite-logo.png"
          alt="SaveBite"
          width={96}
          height={96}
          priority
          className="h-20 w-20 rounded-xl"
        />
        <p className="mt-3 font-mono text-[10px] tracking-[0.08em] text-terracotta">
          {t.home.auth.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl leading-none tracking-tight text-foreground">
          {t.home.auth.title}
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-foreground/65">
          {t.home.auth.subtitle}
        </p>

        {user && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-terracotta/25 bg-terracotta/[0.05] px-3.5 py-3">
            <div>
              <p className="font-mono text-[10px] text-terracotta">
                {t.home.auth.sessionActive}
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {user.name}{' '}
                <span className="font-mono text-[10px] text-foreground/55">{user.role}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => goToRole(user.role)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-terracotta transition-colors hover:text-foreground"
            >
              {t.home.auth.openDashboard}
              <Icon name="arrow" size={14} />
            </button>
          </div>
        )}

        <div className="mt-6">
          <p className="text-[11px] font-medium text-foreground/55">{t.home.auth.rolesLabel}</p>
          <div className="mt-2.5 space-y-2" role="group" aria-label={t.home.auth.rolesLabel}>
            {ROLE_ORDER.map((role) => {
              const selected = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSelectedRole(role)}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left transition-colors ${
                    selected
                      ? 'border-terracotta bg-terracotta/[0.045]'
                      : 'border-stone bg-background/40 hover:border-foreground/25'
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${
                      selected
                        ? 'border-terracotta/30 bg-terracotta text-white'
                        : 'border-stone bg-surface text-foreground/65'
                    }`}
                  >
                    <Icon name={ROLE_ICONS[role]} size={17} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="font-mono text-[10px] font-semibold text-terracotta">
                        {role}
                      </span>
                      <span className="text-sm font-medium text-foreground">
                        {t.home.auth.roleTitles[role]}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-foreground/58">
                      {t.home.auth.roleDescriptions[role]}
                    </span>
                  </span>
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      selected
                        ? 'border-terracotta bg-terracotta text-white'
                        : 'border-foreground/20'
                    }`}
                  >
                    {selected && <Icon name="check" size={10} />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-terracotta px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B04C29] disabled:opacity-60"
        >
          {loading ? t.home.auth.demoLoading : t.home.auth.demoButton}
          {!loading && <Icon name="arrow" size={16} />}
        </button>
        <p className="mt-2 text-center font-mono text-[10px] text-foreground/45">
          {t.home.auth.demoHint}
        </p>

        <div className="my-5 flex items-center gap-3">
          <span className="h-px flex-1 bg-stone" />
          <span className="font-mono text-[10px] text-foreground/40">{t.home.auth.or}</span>
          <span className="h-px flex-1 bg-stone" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-[11px] font-medium text-foreground/70"
              >
                {t.home.auth.name}
              </label>
              <input
                id="auth-name"
                type="text"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t.home.auth.namePlaceholder}
                className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/35 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta/20"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-[11px] font-medium text-foreground/70"
            >
              {t.home.auth.email}
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder={t.home.auth.emailPlaceholder}
              className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/35 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta/20"
            />
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-[11px] font-medium text-foreground/70"
            >
              {t.home.auth.password}
            </label>
            <input
              id="auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
              minLength={6}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t.home.auth.passwordPlaceholder}
              className="mt-1 w-full rounded-md border border-stone bg-background px-3 py-2 text-sm text-foreground placeholder:text-foreground/35 focus:border-terracotta focus:outline-none focus:ring-1 focus:ring-terracotta/20"
            />
          </div>

          {mode === 'register' && (
            <p className="font-mono text-[10px] text-foreground/50">
              {t.home.auth.registerNote} · {selectedRole}
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-md border border-terracotta/25 bg-terracotta/[0.05] px-2.5 py-2 text-xs text-terracotta">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-foreground px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {mode === 'login' ? t.home.auth.submitLogin : t.home.auth.submitRegister}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone pt-3">
          <button
            type="button"
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            className="text-xs font-medium text-foreground/60 transition-colors hover:text-terracotta"
          >
            {mode === 'login' ? t.home.auth.switchRegister : t.home.auth.switchLogin}
          </button>
          <span className="font-mono text-[10px] text-foreground/35">SURABAYA · ID</span>
        </div>
      </div>

      <p className="mt-3 px-2 text-center font-mono text-[10px] leading-relaxed text-foreground/45">
        {t.home.heroNote}
      </p>
    </div>
  );
}
