import { PlusIcon } from "@heroicons/react/24/outline"
import { EmptyState } from "@uoacs/ui"
import Link from "next/link"
import { ProjectCard } from "@/features/project/components/ProjectCard/ProjectCard"
import { ProjectCardSkeleton } from "@/features/project/components/ProjectCard/ProjectCardSkeleton"
import { Routes } from "@/lib/routes"
import type { Project } from "@/payload/payload-types"
import { profileProjectsVariants } from "./ProfileProjects.variants"

export interface ProfileProjectsViewProps {
  /**
   * The ID of the member whose profile this is, which tags the projects they only collaborated on.
   */
  memberID: string
  /**
   * The projects the member authored or collaborated on, newest first.
   */
  projects: Omit<Project, "pageContent">[]
  /**
   * IDs of the projects the signed-in member has liked.
   */
  likedIDs?: string[]
  /**
   * Whether the signed-in member owns this profile, which shows them the new project link.
   */
  isOwner: boolean
}

const NewProjectLink = () => {
  const { newProjectLink, newProjectIcon } = profileProjectsVariants()

  return (
    <Link className={newProjectLink()} href={Routes.PROJECTS.CREATE}>
      <PlusIcon aria-hidden="true" className={newProjectIcon()} />
      <span className="sr-only">New project</span>
    </Link>
  )
}

/**
 * The profile's "Projects" tab: the member's projects as wide cards, and a link to create one for
 * the profile's owner. {@link ProfileProjects} fetches the data.
 */
export const ProfileProjectsView = ({
  memberID,
  projects,
  likedIDs = [],
  isOwner,
}: ProfileProjectsViewProps) => {
  const { list } = profileProjectsVariants()
  const liked = new Set(likedIDs)

  return (
    <div className={list()}>
      {projects.length === 0 ? (
        <EmptyState
          description={
            isOwner
              ? "Projects you create will show up here."
              : "This member hasn't shared any projects yet."
          }
          title="No projects yet"
        />
      ) : (
        <ul className={list()}>
          {projects.map((project) => (
            <li key={project.id}>
              <ProjectCard
                liked={liked.has(project.id)}
                profileMemberID={memberID}
                project={project}
                variant="profile"
              />
            </li>
          ))}
        </ul>
      )}
      {isOwner && <NewProjectLink />}
    </div>
  )
}

/**
 * A loading placeholder with the same layout as {@link ProfileProjectsView}.
 */
export const ProfileProjectsSkeleton = () => {
  const { list } = profileProjectsVariants()

  return (
    <div aria-busy="true" aria-label="Loading projects" className={list()} role="status">
      <ProjectCardSkeleton variant="profile" />
      <ProjectCardSkeleton variant="profile" />
    </div>
  )
}
