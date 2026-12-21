import { Skeleton } from "@uoacs/ui"

/**
 * A loading placeholder with the same layout as {@link FeaturedProjectsCarousel}, so nothing moves
 * when the content loads.
 */
export const FeaturedProjectsSkeleton = () => (
  <div className="flex w-full flex-col pt-6 md:pb-15">
    <p className="font-cartograph text-sm font-semibold md:text-base">
      {/** biome-ignore lint/suspicious/noCommentText: the // is not for a comment */}
      <span className="text-primary">// </span>Featured
    </p>
    <div className="relative -mx-4 mt-8 flex justify-center md:-mx-12 lg:-mx-20">
      <Skeleton className="aspect-[7/5] w-[min(43rem,calc(100vw-2rem))]" />
    </div>
  </div>
)
