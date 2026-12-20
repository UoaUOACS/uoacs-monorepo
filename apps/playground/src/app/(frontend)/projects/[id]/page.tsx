import { AnimatedSuspense, Skeleton } from "@uoacs/ui"
import type { Metadata } from "next"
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
import { getProjectByIDCached } from "@/features/project/project.queries"
import { baseOpenGraph } from "@/lib/metadata"

const { base, content, blocks } = projectPageVariants()

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const { id } = await params
  const project = await getProjectByIDCached(id)
  if (!project) return { title: "Project not found" }

  const { coverImage } = project
  return {
    title: project.name,
    description: project.summary,
    openGraph: {
      ...baseOpenGraph,
      type: "article",
      images:
        typeof coverImage === "object" && coverImage.url
          ? [
              {
                url: coverImage.url,
                alt: coverImage.alt,
                width: coverImage.width ?? undefined,
                height: coverImage.height ?? undefined,
              },
            ]
          : undefined,
    },
  }
}

const ProjectContent = async ({ params }: Pick<PageProps<"/projects/[id]">, "params">) => {
  const { id } = await params
  const project = await getProjectByIDCached(id)
  if (!project) notFound()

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
      <ProjectCollaborators collaborators={toMemberSummaries(project.collaborators)} />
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
