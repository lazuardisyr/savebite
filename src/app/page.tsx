'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { useI18n } from '@/lib/i18n/context';
import { RoleAuthPanel } from '@/components/home/RoleAuthPanel';
import { RescueFeed } from '@/components/home/RescueFeed';
import { SurabayaNetworkPreview } from '@/components/map/SurabayaNetworkPreview';
import { Icon } from '@/components/ui/Icon';

const reveal = {
  initial: { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-70px' },
  transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
};

const NETWORK_STATS = [
  { value: '18', suffix: '' },
  { value: '3', suffix: '' },
  { value: '7', suffix: '' },
];

const DSA_META = [
  {
    index: '01',
    file: 'priority-queue.ts',
    time: 'enqueue / dequeue O(log n)',
    space: 'O(n)',
  },
  {
    index: '02',
    file: 'linked-list.ts',
    time: 'insert tail O(1) · find O(n)',
    space: 'O(n)',
  },
  {
    index: '03',
    file: 'stack.ts',
    time: 'push / pop O(1)',
    space: 'O(n)',
  },
  {
    index: '04',
    file: 'tree.ts',
    time: 'insert / find O(V)',
    space: 'O(V)',
  },
  {
    index: '05',
    file: 'recursion.ts',
    time: 'aggregate / search O(V)',
    space: 'O(h)',
  },
  {
    index: '06',
    file: 'graph-dijkstra.ts',
    time: 'O((V + E) log V)',
    space: 'O(V + E)',
  },
];

const CARD_SPANS = [
  'lg:col-span-5',
  'lg:col-span-4',
  'lg:col-span-3',
  'lg:col-span-3',
  'lg:col-span-4',
  'lg:col-span-5',
];

export default function HomePage() {
  const { t } = useI18n();

  return (
    <div className="bg-background">
      <section className="grid min-h-screen overflow-hidden border-b border-stone lg:grid-cols-[1.08fr_0.92fr]">
        {/* Editorial rescue ledger */}
        <div className="relative flex flex-col justify-between bg-[#231F20] px-6 py-12 text-[#FAF7F2] sm:px-10 lg:px-14 lg:py-16 xl:px-20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-[10px] text-white/45">
            <span>SURABAYA · JAWA TIMUR</span>
            <span className="tabular-nums">07.257°S / 112.752°E</span>
          </div>

          <div className="mx-auto w-full max-w-[760px] py-12 lg:py-16">
            <span className="inline-flex flex-wrap items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] leading-relaxed text-[#E7E2D8]/85">
              <span className="h-1.5 w-1.5 rounded-full bg-ochre" />
              {t.home.badge}
            </span>

            <h1 className="mt-7 max-w-[720px] font-serif text-[clamp(2.7rem,4.9vw,5.15rem)] font-semibold leading-[0.97] tracking-[-0.025em] text-[#FAF7F2]">
              {t.home.heroTitle}{' '}
              <span className="text-terracotta">{t.home.heroTitleAccent}</span>
            </h1>

            <p className="mt-6 max-w-[610px] text-[14px] leading-7 text-white/65 sm:text-[15px]">
              {t.home.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="#rescue"
                className="inline-flex items-center gap-2 rounded-md bg-[#FAF7F2] px-4 py-2.5 text-xs font-semibold text-[#231F20] transition-colors hover:bg-white"
              >
                {t.home.primaryAction}
                <Icon name="arrow" size={14} />
              </Link>
              <Link
                href="#network"
                className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-2.5 text-xs font-semibold text-white/85 transition-colors hover:border-white/45 hover:text-white"
              >
                {t.home.secondaryAction}
                <Icon name="pin" size={14} />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-2.5">
              {t.home.metrics.map((metric, index) => (
                <div
                  key={metric.label}
                  className="rounded-lg border border-white/12 bg-white/[0.035] p-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[26px] font-semibold tabular-nums tracking-tight text-[#FAF7F2]">
                      {metric.value}
                    </span>
                    <span className="font-mono text-[9px] text-white/25">
                      0{index + 1}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-medium text-white/80">{metric.label}</p>
                  <p className="mt-1 text-[10px] leading-snug text-white/40">{metric.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4 font-mono text-[9px] text-white/35">
            <span>S1 PENDIDIKAN TEKNOLOGI INFORMASI · UNESA</span>
            <span>SDG 2 / SDG 12 · ZERO HUNGER &amp; RESPONSIBLE CONSUMPTION</span>
          </div>
        </div>

        {/* Sign-in console */}
        <div
          id="signin"
          className="relative flex min-h-full flex-col justify-center bg-[#FAF7F2] px-5 py-12 sm:px-8 lg:px-10 xl:px-14"
        >
          <div className="mx-auto mb-5 flex w-full max-w-[520px] items-center justify-between font-mono text-[10px] text-foreground/40">
            <span>PORTAL / MULTI-USER</span>
            <span className="tabular-nums">03 ROLES</span>
          </div>

          <RoleAuthPanel />

          <div className="mx-auto mt-6 grid w-full max-w-[520px] grid-cols-3 divide-x divide-stone rounded-lg border border-stone bg-surface/60 py-3 text-center">
            {[
              { value: '18', label: t.home.metrics[0].label },
              { value: '06', label: t.home.metrics[2].label },
              { value: '02', label: 'SDGs' },
            ].map((stat) => (
              <div key={stat.label} className="px-2">
                <p className="font-mono text-base font-semibold tabular-nums text-foreground">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[9px] leading-tight text-foreground/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Too Good To Go-style rescue feed */}
      <section id="rescue" className="border-b border-stone bg-background">
        <motion.div
          {...reveal}
          className="mx-auto w-full max-w-[1500px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <RescueFeed />
        </motion.div>
      </section>

      {/* Real Surabaya map */}
      <section id="network" className="border-b border-stone bg-surface">
        <motion.div
          {...reveal}
          className="mx-auto w-full max-w-[1500px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="grid items-end gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="font-mono text-[10px] tracking-[0.08em] text-terracotta">
                {t.home.network.eyebrow}
              </p>
              <h2 className="mt-2 max-w-2xl font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
                {t.home.network.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/65">
                {t.home.network.description}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border border-stone bg-stone">
              {NETWORK_STATS.map((stat, index) => (
                <div key={stat.value} className="bg-background px-4 py-4">
                  <p className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[10px] leading-tight text-foreground/55">
                    {[t.home.network.nodes, t.home.network.hubs, t.home.network.care][index]}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8">
            <SurabayaNetworkPreview />
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] text-foreground/45">
            <span>{t.home.network.note}</span>
            <Link
              href="/courier"
              className="inline-flex items-center gap-1.5 text-terracotta transition-opacity hover:opacity-75"
            >
              {t.nav.courier}
              <Icon name="arrow" size={12} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Six explicit data structures */}
      <section id="structures" className="bg-[#F4EFE6]">
        <motion.div
          {...reveal}
          className="mx-auto w-full max-w-[1500px] px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="flex flex-wrap items-end justify-between gap-6 border-b border-stone pb-6">
            <div>
              <p className="font-mono text-[10px] tracking-[0.08em] text-terracotta">
                {t.home.dsa.eyebrow}
              </p>
              <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight text-foreground sm:text-4xl">
                {t.home.dsa.title}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-foreground/65">
                {t.home.dsa.description}
              </p>
            </div>
            <Link
              href="/dsa-lab"
              className="inline-flex items-center gap-1.5 rounded-md border border-stone bg-surface px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-terracotta hover:text-terracotta"
            >
              {t.nav.dsaLab}
              <Icon name="arrow" size={14} />
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-12">
            {t.home.dsa.items.map((item, index) => {
              const meta = DSA_META[index];
              const dark = index === 5;
              return (
                <article
                  key={meta.file}
                  className={`flex min-h-[230px] flex-col rounded-xl border p-5 ${CARD_SPANS[index]} ${
                    dark
                      ? 'border-[#231F20] bg-[#231F20] text-[#FAF7F2]'
                      : 'border-stone bg-surface text-foreground'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className={`font-mono text-[10px] ${
                          dark ? 'text-white/40' : 'text-foreground/40'
                        }`}
                      >
                        {meta.index}
                      </p>
                      <h3
                        className={`mt-1 font-serif text-xl tracking-tight ${
                          dark ? 'text-[#FAF7F2]' : 'text-foreground'
                        }`}
                      >
                        {item.name}
                      </h3>
                    </div>
                    <span
                      className={`rounded border px-2 py-1 font-mono text-[9px] ${
                        dark
                          ? 'border-white/15 text-white/55'
                          : 'border-stone text-foreground/45'
                      }`}
                    >
                      {meta.space}
                    </span>
                  </div>

                  <p
                    className={`mt-3 text-sm leading-relaxed ${
                      dark ? 'text-white/65' : 'text-foreground/65'
                    }`}
                  >
                    {item.job}
                  </p>
                  <p
                    className={`mt-2 text-[11px] leading-relaxed ${
                      dark ? 'text-white/40' : 'text-foreground/45'
                    }`}
                  >
                    {item.note}
                  </p>

                  <div
                    className={`mt-auto grid grid-cols-2 gap-3 border-t pt-3 ${
                      dark ? 'border-white/10' : 'border-stone/80'
                    }`}
                  >
                    <div>
                      <p
                        className={`font-mono text-[9px] ${
                          dark ? 'text-white/35' : 'text-foreground/40'
                        }`}
                      >
                        {t.home.dsa.time}
                      </p>
                      <p
                        className={`mt-0.5 font-mono text-[10px] ${
                          dark ? 'text-[#E7E2D8]' : 'text-foreground/70'
                        }`}
                      >
                        {meta.time}
                      </p>
                    </div>
                    <div>
                      <p
                        className={`font-mono text-[9px] ${
                          dark ? 'text-white/35' : 'text-foreground/40'
                        }`}
                      >
                        {t.home.dsa.source}
                      </p>
                      <p
                        className={`mt-0.5 font-mono text-[10px] ${
                          dark ? 'text-[#D98A2B]' : 'text-terracotta'
                        }`}
                      >
                        src/lib/dsa/{meta.file}
                      </p>
                    </div>
                  </div>

                  {dark && (
                    <svg
                      viewBox="0 0 260 54"
                      className="mt-4 h-10 w-full text-terracotta"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M4 42 C42 42 52 20 88 20 S140 46 176 34 220 8 256 12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeDasharray="4 4"
                        opacity=".55"
                      />
                      {[4, 88, 176, 256].map((x, pointIndex) => (
                        <circle
                          key={x}
                          cx={x}
                          cy={[42, 20, 34, 12][pointIndex]}
                          r="3"
                          fill="currentColor"
                        />
                      ))}
                    </svg>
                  )}
                </article>
              );
            })}
          </div>
        </motion.div>
      </section>

    </div>
  );
}
