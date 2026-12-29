import { IntentPrefetchLink } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import type { ReactNode } from "react"
import { Routes } from "@/lib/routes"

interface ProjectCardAuthorLinkProps {
  /**
   * The author's username. Without it, the children show without a link
   */
  username?: string
  className?: string
  children: ReactNode
}

/**
 * Links a project card's author to their profile.
 * Style the children's hover state with `group-hover/author`.
 */
export const ProjectCardAuthorLink = ({
  username,
  className,
  children,
}: ProjectCardAuthorLinkProps) =>
  username ? (
    <IntentPrefetchLink
      className={cn("group/author", className)}
      href={Routes.PROFILE.USERNAME(username)}
    >
      {children}
    </IntentPrefetchLink>
  ) : (
    <div className={className}>{children}</div>
  )
