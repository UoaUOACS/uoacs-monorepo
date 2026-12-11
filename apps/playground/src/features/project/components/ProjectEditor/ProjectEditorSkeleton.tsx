import { Skeleton } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { projectCardVariants } from "@/features/project/components/ProjectCard/ProjectCard.variants"

const { base, content } = projectCardVariants({ variant: "profile" })

interface ProjectEditorSkeletonProps {
  /**
   * Whether the project is not saved yet, so the toolbar has no menu
   */
  create?: boolean
}

/**
 * A label, its character count and its input, as in the editor's text fields
 */
const FieldSkeleton = ({
  labelClassName,
  inputClassName,
}: {
  labelClassName: string
  inputClassName: string
}) => (
  <div className="flex flex-col gap-2">
    <Skeleton className={cn("h-5", labelClassName)} />
    <Skeleton className="-mt-1 h-3 w-10 md:h-4.25" />
    <Skeleton className={cn("w-full", inputClassName)} />
  </div>
)

/**
 * A loading placeholder with the same layout as `ProjectEditor`
 */
export const ProjectEditorSkeleton = ({ create }: ProjectEditorSkeletonProps) => (
  <div aria-hidden="true" className="flex w-full flex-col gap-4 max-sm:-mt-6">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 md:grid-cols-[1fr_auto_1fr]">
      <Skeleton className="col-start-1 row-start-1 h-6 w-full max-w-50 md:col-start-2 md:w-50" />
      <div className="col-start-2 row-start-1 flex items-center gap-x-1 justify-self-end sm:gap-x-4 md:col-start-3">
        <Skeleton className="h-6.5 w-37 max-sm:hidden md:h-8.5" />
        <Skeleton className="h-6.5 w-19 sm:w-33 md:h-8.5" />
        <Skeleton className={cn("size-8 rounded-full sm:size-10", create && "sm:hidden")} />
      </div>
    </div>
    <div className="flex flex-col gap-12 md:gap-15">
      <div className={base({ className: "border border-gray-200" })}>
        <Skeleton className="aspect-4/3 h-auto w-full rounded-2xl md:w-64 md:shrink-0 md:self-start lg:w-100" />
        <div className={content({ className: "md:justify-center" })}>
          <FieldSkeleton inputClassName="h-9.25 md:h-10.5" labelClassName="w-14" />
          <FieldSkeleton inputClassName="h-16" labelClassName="w-18" />
          <Skeleton className="h-10 w-44 self-end rounded-full" />
        </div>
      </div>
      <Skeleton className="min-h-80 w-full" />
    </div>
  </div>
)
