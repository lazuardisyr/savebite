'use client';

import { useEffect, useState } from 'react';
import { useI18n } from '@/lib/i18n/context';

interface ExpiryCountdownProps {
  expiresAt: string | Date;
  className?: string;
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function ExpiryCountdown({ expiresAt, className = '' }: ExpiryCountdownProps) {
  const { t, locale } = useI18n();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  const expiresMs = new Date(expiresAt).getTime();
  const dateLabel = new Date(expiresAt).toLocaleString(
    locale === 'id' ? 'id-ID' : 'en-US',
    { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
  );
  const remaining = expiresMs - nowMs;

  let badgeLabel: string;
  let badgeClass: string;
  if (remaining <= 0) {
    badgeLabel = t.expiry.expired;
    badgeClass = 'border-stone bg-background text-foreground/50';
  } else {
    const totalSeconds = Math.floor(remaining / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (remaining < 60 * 60 * 1000) {
      badgeLabel = `${t.expiry.urgentPrefix} · ${minutes}m ${pad(seconds)}${t.expiry.secondUnit}`;
      badgeClass = 'border-terracotta/35 bg-terracotta/10 text-terracotta animate-pulse';
    } else {
      const prefix = t.expiry.remainingPrefix ? `${t.expiry.remainingPrefix} ` : '';
      const suffix = t.expiry.leftSuffix ? ` ${t.expiry.leftSuffix}` : '';
      badgeLabel = `${prefix}${pad(hours)}${t.expiry.hourUnit} ${pad(minutes)}m ${pad(seconds)}${t.expiry.secondUnit}${suffix}`;
      badgeClass = 'border-ochre/35 bg-ochre/10 text-ochre';
    }
  }

  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <span className="font-mono text-[10px] leading-tight text-foreground/55">{dateLabel}</span>
      <span
        className={`inline-flex w-fit items-center rounded border px-2 py-0.5 font-mono text-[10px] font-semibold tabular-nums ${badgeClass}`}
      >
        {badgeLabel}
      </span>
    </div>
  );
}
