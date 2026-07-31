export function ProductCardSkeleton() {
  return (
    <div className="rounded-2xl border border-white/5 bg-surface-elevated/50 p-3 animate-pulse">
      <div className="aspect-[4/5] rounded-xl bg-white/5" />
      <div className="mt-4 h-4 w-3/4 rounded bg-white/5" />
      <div className="mt-2 h-3 w-1/2 rounded bg-white/5" />
      <div className="mt-4 h-6 w-1/3 rounded bg-white/5" />
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}
