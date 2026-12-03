'use client';

interface BigOCardProps {
  moduleName: string;
  timeComplexity: string;
  spaceComplexity: string;
  rationale: string;
}

export function BigOCard({
  moduleName,
  timeComplexity,
  spaceComplexity,
  rationale,
}: BigOCardProps) {
  return (
    <div className="rounded-lg border border-stone bg-background p-4 shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone pb-2.5">
        <span className="font-mono text-xs font-semibold uppercase tracking-wider text-terracotta">
          {moduleName}
        </span>
        <div className="flex items-center gap-3 font-mono text-xs">
          <span className="rounded bg-surface px-2 py-0.5 border border-stone text-foreground">
            Time: <strong>{timeComplexity}</strong>
          </span>
          <span className="rounded bg-surface px-2 py-0.5 border border-stone text-foreground">
            Space: <strong>{spaceComplexity}</strong>
          </span>
        </div>
      </div>
      <p className="mt-2.5 text-xs leading-relaxed text-foreground/80">{rationale}</p>
    </div>
  );
}
