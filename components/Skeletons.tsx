export function CardSkeleton() {
  return (
    <div className="animate-pulse rounded-3xl border-[3px] border-brand-navy bg-white p-5 shadow-[6px_6px_0_#1A1550]">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="h-9 w-9 rounded-full bg-brand-navy/15" />
          <div className="space-y-2">
            <div className="h-4 w-44 rounded bg-brand-navy/15" />
            <div className="h-3 w-64 rounded bg-brand-navy/10" />
          </div>
        </div>
        <div className="h-6 w-20 rounded bg-brand-navy/15" />
      </div>
      <div className="mt-4 h-8 w-full rounded-xl bg-brand-navy/10" />
    </div>
  );
}
