import { AnimatedSuspense, SessionUnavailable } from "@uoacs/ui"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { redirectToLogin } from "@/features/auth/auth.helpers"
import { ProjectEditor } from "@/features/project/components/ProjectEditor/ProjectEditor"
import { ProjectEditorSkeleton } from "@/features/project/components/ProjectEditor/ProjectEditorSkeleton"
import { toFormValues, toMediaLookup } from "@/features/project/editor/projectForm.options"
import { toProjectAuthor } from "@/features/project/helpers/toProjectAuthor"
import { getEditableProject } from "@/features/project/project.queries"
import { Routes } from "@/lib/routes"

export const metadata: Metadata = {
  title: "Edit project",
}

const EditProjectContent = async ({ params }: Pick<PageProps<"/projects/[id]/edit">, "params">) => {
  const { id } = await params
  const result = await getEditableProject(id)
  if (result.status !== "found") {
    if (result.status === "unauthenticated") redirectToLogin(Routes.PROJECTS.EDIT(id))
    if (result.status === "unavailable") return <SessionUnavailable />
    return notFound()
  }

  const { project, member } = result
  // A draft may have no cover yet
  const coverImageURL =
    typeof project.coverImage === "object" ? (project.coverImage?.url ?? undefined) : undefined

  return (
    <ProjectEditor
      author={toProjectAuthor(member)}
      coverImageURL={coverImageURL}
      initialValues={toFormValues(project)}
      isPublished={project._status === "published"}
      likeCount={project.likeCount ?? 0}
      media={toMediaLookup(project)}
      projectID={project.id}
    />
  )
}

export default function EditProjectPage({ params }: PageProps<"/projects/[id]/edit">) {
  return (
    <AnimatedSuspense fallback={<ProjectEditorSkeleton />}>
      <EditProjectContent params={params} />
    </AnimatedSuspense>
  )
}
