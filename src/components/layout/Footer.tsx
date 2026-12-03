'use client';

import Link from 'next/link';
import { useI18n } from '@/lib/i18n/context';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="bg-[#231F20] text-[#FAF7F2]">
      <div className="mx-auto w-full max-w-[1500px] px-5 py-14 sm:px-8 lg:px-12 lg:py-16">
        <div className="grid gap-10 border-b border-white/10 pb-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-serif text-2xl tracking-tight">{t.brand}</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/55">
              {t.tagline}. {t.home.footer.rights}
            </p>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[10px] text-white/50">
              <Link href="/donor" className="transition-colors hover:text-white">
                {t.nav.donor}
              </Link>
              <Link href="/recipient" className="transition-colors hover:text-white">
                {t.nav.recipient}
              </Link>
              <Link href="/courier" className="transition-colors hover:text-white">
                {t.nav.courier}
              </Link>
              <Link href="/dsa-lab" className="transition-colors hover:text-white">
                {t.nav.dsaLab}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <p className="font-mono text-[9px] text-white/35">{t.home.footer.academic}</p>
            <p className="mt-3 text-sm font-medium text-white/90">{t.home.footer.program}</p>
            <p className="mt-1 text-sm text-[#D98A2B]">{t.home.footer.university}</p>
            <p className="mt-3 font-mono text-[10px] text-white/40">{t.home.footer.project}</p>
          </div>

          <div className="lg:col-span-3">
            <p className="font-mono text-[9px] text-white/35">{t.home.footer.goals}</p>
            <div className="mt-3 space-y-3">
              {[
                { number: '2', label: t.home.footer.sdg2, note: t.home.footer.sdg2Note },
                { number: '12', label: t.home.footer.sdg12, note: t.home.footer.sdg12Note },
              ].map((goal) => (
                <div key={goal.number} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-white/15 font-mono text-xs font-semibold text-[#D98A2B]">
                    {goal.number}
                  </span>
                  <div>
                    <p className="text-[11px] font-medium text-white/85">{goal.label}</p>
                    <p className="mt-0.5 text-[10px] leading-snug text-white/40">{goal.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-b border-white/10 py-6">
          <p className="font-serif text-sm leading-relaxed tracking-tight text-white/85">
            <span className="text-[#D98A2B]">{t.home.footer.creditLabel}</span>
            <span className="mx-2 text-white/25">—</span>
            {t.home.footer.creditNames}
          </p>
          <p className="mt-1.5 font-mono text-[10px] leading-relaxed text-white/40">
            {t.home.footer.creditProgram}
            <span className="mx-2 text-white/20">|</span>
            {t.home.footer.creditUniversity}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 font-mono text-[9px] text-white/30">
          <span>© 2026 SaveBite · {t.home.footer.university}</span>
          <span>SDG 02 / SDG 12 · SURABAYA, ID</span>
        </div>
      </div>
    </footer>
  );
}
