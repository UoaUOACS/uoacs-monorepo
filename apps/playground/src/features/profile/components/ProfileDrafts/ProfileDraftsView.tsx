import { EmptyState } from "@uoacs/ui"
import { ProjectCard } from "@/features/project/components/ProjectCard/ProjectCard"
import type { Project } from "@/payload/payload-types"

export interface ProfileDraftsViewProps {
  /**
   * The member's drafts, latest edit first.
   */
  drafts: Omit<Project, "pageContent">[]
}

/**
 * The profile's "Drafts" tab, which only the profile's owner sees. {@link ProfileDrafts} fetches
 * the data.
 */
export const ProfileDraftsView = ({ drafts }: ProfileDraftsViewProps) =>
  drafts.length === 0 ? (
    <EmptyState description="Projects you save as drafts will show up here." title="No drafts" />
  ) : (
    <ul className="flex flex-col gap-6">
      {drafts.map((draft) => (
        <li key={draft.id}>
          <ProjectCard project={draft} variant="profile" />
        </li>
      ))}
    </ul>
  )
