export function Skeleton({ className = '' }: { className?: string }) {
  return <span className={`block animate-pulse rounded-lg bg-white/10 ${className}`} aria-hidden="true" />;
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading content" role="status">
      <span className="sr-only">Loading content</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card-surface overflow-hidden p-6">
          <Skeleton className="h-12 w-12 rounded-xl" />
          <Skeleton className="mt-5 h-5 w-3/4" />
          <Skeleton className="mt-3 h-4 w-full" />
          <Skeleton className="mt-2 h-4 w-5/6" />
          <Skeleton className="mt-5 h-4 w-24" />
        </div>
      ))}
    </div>
  );
}

export function ImageCardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-label="Loading content" role="status">
      <span className="sr-only">Loading content</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="card-surface overflow-hidden">
          <Skeleton className="aspect-[4/3] rounded-none" />
          <div className="p-6">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-5 w-3/4" />
            <Skeleton className="mt-3 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-5/6" />
          </div>
        </div>
      ))}
    </div>
  );
}
