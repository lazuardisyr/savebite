interface StatCardProps {
  label: string;
  value: string | number;
  detail: string;
  accent?: boolean;
}

export function StatCard({ label, value, detail, accent = false }: StatCardProps) {
  return (
    <div className="rounded-lg border border-stone bg-surface p-4 shadow-[0_4px_20px_-4px_rgba(35,31,32,0.07)] transition-[box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(35,31,32,0.12)]">
      <p className="text-[11px] font-medium text-foreground/60">{label}</p>
      <p
        className={`mt-2 font-mono text-2xl font-semibold tabular-nums tracking-tight ${
          accent ? 'text-terracotta' : 'text-foreground'
        }`}
      >
        {value}
      </p>
      <p className="mt-1 text-[11px] text-foreground/55">{detail}</p>
    </div>
  );
}
