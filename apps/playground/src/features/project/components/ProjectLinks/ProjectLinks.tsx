import { GlobeAltIcon } from "@heroicons/react/24/outline"
import { SocialIcon } from "@uoacs/ui"
import type { Project } from "@/payload/payload-types"

const ICON_CLASS_NAME = "size-11.5 text-gray-900"

export interface ProjectLinksProps {
  project: Pick<Project, "github" | "website">
}

/**
 * Icon links to the project's GitHub repo and website, or nothing when it has neither
 */
export const ProjectLinks = ({ project: { github, website } }: ProjectLinksProps) => {
  if (!github && !website) return null

  return (
    // A row above the content on small screens, a column beside it from md up
    <div className="flex justify-end gap-3 md:flex-col">
      {github && (
        <a aria-label="GitHub repo" href={github} rel="noopener noreferrer" target="_blank">
          <SocialIcon.GitHub className={ICON_CLASS_NAME} />
        </a>
      )}
      {website && (
        <a aria-label="Website" href={website} rel="noopener noreferrer" target="_blank">
          <GlobeAltIcon aria-hidden="true" className={ICON_CLASS_NAME} />
        </a>
      )}
    </div>
  )
}
