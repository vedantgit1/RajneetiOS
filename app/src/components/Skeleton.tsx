// Shimmer placeholder used while live data loads — mirrors the final layout so
// content appears to "fill in" rather than pop in after a blank spinner.
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />;
}

export function SkeletonDark({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-base-800 ${className}`} />;
}
