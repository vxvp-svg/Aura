// Skeleton loader variants
export const SkeletonBlock = ({ className = '' }) => (
  <div className={`animate-pulse rounded-lg bg-slate-200 dark:bg-slate-700 ${className}`} />
);

export const ProductCardSkeleton = () => (
  <div className="glass-card rounded-2xl overflow-hidden">
    <SkeletonBlock className="h-56 w-full rounded-none" />
    <div className="p-4 space-y-3">
      <SkeletonBlock className="h-4 w-3/4" />
      <SkeletonBlock className="h-3 w-1/2" />
      <div className="flex justify-between items-center pt-1">
        <SkeletonBlock className="h-5 w-20" />
        <SkeletonBlock className="h-8 w-24 rounded-full" />
      </div>
    </div>
  </div>
);

export const ProfileSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center gap-4">
      <SkeletonBlock className="h-20 w-20 rounded-full" />
      <div className="space-y-2 flex-1">
        <SkeletonBlock className="h-5 w-40" />
        <SkeletonBlock className="h-4 w-60" />
      </div>
    </div>
    {[...Array(3)].map((_, i) => <SkeletonBlock key={i} className="h-12 w-full rounded-xl" />)}
  </div>
);

export const OrderSkeleton = () => (
  <div className="space-y-4">
    {[...Array(3)].map((_, i) => (
      <div key={i} className="glass-card rounded-2xl p-5 space-y-3">
        <div className="flex justify-between">
          <SkeletonBlock className="h-5 w-32" />
          <SkeletonBlock className="h-5 w-20 rounded-full" />
        </div>
        <SkeletonBlock className="h-4 w-48" />
        <SkeletonBlock className="h-10 w-full rounded-xl" />
      </div>
    ))}
  </div>
);
