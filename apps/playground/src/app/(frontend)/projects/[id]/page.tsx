import { AnimatedSuspense, Skeleton } from "@uoacs/ui"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import { BlockView } from "@/features/project/components/BlockViews/BlockView"
import { ProjectCollaborators } from "@/features/project/components/ProjectCollaborators/ProjectCollaborators"
import {
  ProjectHeader,
  ProjectHeaderActionsSkeleton,
  ProjectHeaderSkeleton,
} from "@/features/project/components/ProjectHeader/ProjectHeader"
import { ProjectHeaderActions } from "@/features/project/components/ProjectHeader/ProjectHeaderActions"
import { ProjectLinks } from "@/features/project/components/ProjectLinks/ProjectLinks"
import { projectPageVariants } from "@/features/project/components/ProjectPage/ProjectPage.variants"
import { getProjectByIDForViewer } from "@/features/project/project.queries"

const { base, content, blocks } = projectPageVariants()

const ProjectContent = async ({ params }: Pick<PageProps<"/projects/[id]">, "params">) => {
  const { id } = await params
  const project = await getProjectByIDForViewer(id)
  if (!project) notFound()

  const visibleCollaborators = project.anonymous ? [] : (project.collaborators ?? [])

  return (
    <article className={base()}>
      <ProjectHeader
        actions={
          <Suspense fallback={<ProjectHeaderActionsSkeleton />}>
            <ProjectHeaderActions project={project} />
          </Suspense>
        }
        project={project}
      />
      <div className={content()}>
        <ProjectLinks project={project} />
        <div className={blocks()}>
          {project.pageContent.map((block, index) => (
            <BlockView block={block} key={block.id ?? index} />
          ))}
        </div>
      </div>
      <ProjectCollaborators collaborators={toMemberSummaries(visibleCollaborators)} />
    </article>
  )
}

export default function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  return (
    <AnimatedSuspense fallback={<ProjectPageSkeleton />}>
      <ProjectContent params={params} />
    </AnimatedSuspense>
  )
}

const ProjectPageSkeleton = () => (
  <div aria-hidden="true" className={base()}>
    <ProjectHeaderSkeleton />
    <div className={blocks()}>
      <Skeleton className="h-32 w-full" />
      <Skeleton className="aspect-3/2 w-full" />
    </div>
  </div>
)
