import { Skeleton } from "@uoacs/ui"

/**
 * A loading placeholder with the same layout as {@link FeaturedProjectsCarousel}, so nothing moves
 * when the content loads.
 */
export const FeaturedProjectsSkeleton = () => (
  <div className="flex w-full flex-col pt-6 md:pb-15">
    <p className="font-cartograph text-base font-semibold md:text-lg">
      {/** biome-ignore lint/suspicious/noCommentText: the // is not for a comment */}
      <span className="text-primary">// </span>Featured
    </p>

    {/* Full bleed, mirroring the track: the side placeholders peek past the container's edges */}
    <div className="relative -mx-4 mt-8 md:-mx-12 lg:-mx-20">
      <div className="flex items-center justify-center gap-24 overflow-hidden py-4">
        <Skeleton className="aspect-[7/5] h-auto w-[min(43rem,calc(100vw-2rem))] shrink-0 scale-y-80" />
        <Skeleton className="aspect-[7/5] h-auto w-[min(43rem,calc(100vw-2rem))] shrink-0" />
        <Skeleton className="aspect-[7/5] h-auto w-[min(43rem,calc(100vw-2rem))] shrink-0 scale-y-80" />
        <Skeleton className="absolute top-1/2 left-6 z-20 hidden size-11 -translate-y-1/2 rounded-full md:left-14 md:grid lg:left-24" />
        <Skeleton className="absolute top-1/2 right-6 z-20 hidden size-11 -translate-y-1/2 rounded-full md:right-14 md:grid lg:right-24" />
      </div>
    </div>

    <div className="mt-4 flex items-center justify-center gap-2">
      <Skeleton className="my-2.5 h-1 w-10 rounded-full md:w-16" />
      <Skeleton className="my-2.5 h-1 w-10 rounded-full md:w-16" />
      <Skeleton className="my-2.5 h-1 w-10 rounded-full md:w-16" />
    </div>
  </div>
)
