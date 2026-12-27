import { UserIcon } from "@heroicons/react/24/outline"
import { LightBulbIcon } from "@heroicons/react/24/solid"
import { Heading, LazyImage, Skeleton } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import Link from "next/link"
import type { HTMLAttributes, ReactNode } from "react"
import type { MemberSummary } from "@/features/member/member.types"
import { ProjectCollaborators } from "@/features/project/components/ProjectCollaborators/ProjectCollaborators"
import type { ProjectTag } from "@/features/project/constants/tags.constants"
import { DISCOVER_ID, getDiscoverHref } from "@/features/project/helpers/discover"
import { UNKNOWN_AUTHOR_NAME } from "@/features/project/project.constants"
import { Routes } from "@/lib/routes"
import type { Member, Project } from "@/payload/payload-types"

const AVATAR_CLASS_NAME = "relative size-12 shrink-0 overflow-hidden rounded-full bg-gray-200"

const TAG_CLASS_NAME =
  "block rounded-sm border border-gray-300 bg-white px-3 py-1 text-sm text-gray-900"

/**
 * The author fields that a project page shows
 */
export type ProjectAuthor = Pick<Member, "firstName" | "lastName" | "username" | "profilePicture">

export interface ProjectHeaderProps {
  /**
   * A project with its author and the author's profile picture populated
   */
  project: Pick<Project, "name" | "summary" | "hackathon" | "tags" | "anonymous" | "unfinished"> & {
    author: string | ProjectAuthor | null
  }
  /**
   * The like button and the author's edit link
   */
  actions?: ReactNode
  /**
   * Show the author, collaborators and tags without links, as a link prefetches its page
   */
  removeLinks?: boolean
  /**
   * Shown as a count beside the author, which opens a list of them
   */
  collaborators?: MemberSummary[]
}

/**
 * The top of a project page: the author, the project's name, summary and tags, and actions. Each
 * tag links to the home page's projects with that tag.
 */
export const ProjectHeader = ({
  project,
  actions,
  removeLinks,
  collaborators = [],
}: ProjectHeaderProps) => {
  const { name, summary, author, anonymous, hackathon, unfinished, tags } = project
  // An unpopulated author is just an ID (e.g. deleted member), or null when anonymous
  const populatedAuthor = author !== null && typeof author === "object" ? author : null

  const authorName = populatedAuthor
    ? `${populatedAuthor.firstName} ${populatedAuthor.lastName}`
    : anonymous
      ? "Anonymous"
      : UNKNOWN_AUTHOR_NAME

  const profilePicture = populatedAuthor?.profilePicture
  const profilePictureURL =
    profilePicture !== null && typeof profilePicture === "object" ? profilePicture.url : undefined

  const authorHref =
    populatedAuthor && !removeLinks ? Routes.PROFILE.USERNAME(populatedAuthor.username) : undefined

  return (
    <header className="flex w-full flex-col gap-6">
      {/* Stacks below md, so the author's name never competes with the actions for one line */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="group/author relative flex min-w-0 items-center gap-4 md:mr-auto">
          {/* Duplicates the name link, so hide it from keyboard and screen reader users */}
          <AuthorLink
            aria-hidden="true"
            className={AVATAR_CLASS_NAME}
            href={authorHref}
            tabIndex={-1}
          >
            {profilePictureURL ? (
              <LazyImage
                alt={authorName}
                className="object-cover!"
                containerClassName="h-full w-full"
                fill
                sizes="48px"
                src={profilePictureURL}
              />
            ) : (
              <UserIcon aria-hidden="true" className="size-full p-[20%] text-gray-400" />
            )}
          </AuthorLink>
          <div className="flex min-w-0 flex-col gap-1">
            <Heading className="justify-start text-left font-bold" h={4}>
              {name}
            </Heading>
            <div className="flex min-w-0 items-center gap-2.5">
              <AuthorLink className="truncate text-sm text-gray-500" href={authorHref}>
                <span className="truncate text-sm text-gray-900 group-has-[[data-author]:hover]/author:underline">
                  {authorName}
                </span>
              </AuthorLink>
              <ProjectCollaborators
                collaborators={collaborators}
                removeProfileLinks={removeLinks}
              />
            </div>
          </div>
        </div>
        {/* empty:hidden, so a passed component that renders nothing cannot leave a stray gap */}
        {actions ? (
          <div className="flex min-w-0 items-center justify-end gap-4 empty:hidden md:order-last">
            {actions}
          </div>
        ) : null}
        {/* On phones the badge gets its own line above the summary, so the name always has room.
            From md up it joins the actions, with a minimum width so it cannot shrink away. */}
        {hackathon ? (
          <div className="flex min-w-0 items-center justify-end gap-1.5 text-gray-900 md:min-w-40">
            <LightBulbIcon aria-hidden="true" className="size-5 shrink-0" />
            <span className="paragraph truncate font-semibold">{hackathon}</span>
          </div>
        ) : null}
        {unfinished && <span>Unfinished</span>}
      </div>
      <p className="text-pretty text-gray-600">{summary}</p>
      {tags && tags.length > 0 ? (
        <ul aria-label="Tags" className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <li key={tag}>
              {removeLinks ? (
                <span className={TAG_CLASS_NAME}>{tag}</span>
              ) : (
                <Link
                  className={cn(
                    TAG_CLASS_NAME,
                    "transition-colors hover:border-gray-400 hover:bg-gray-100",
                  )}
                  href={getTagHref(tag)}
                >
                  {tag}
                </Link>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </header>
  )
}

/**
 * The home page's projects with a tag, scrolled to the search and filters
 */
const getTagHref = (tag: ProjectTag) => `${getDiscoverHref({ tags: [tag] })}#${DISCOVER_ID}`

/**
 * A link to the author's profile, or a plain element when the author has no profile to link to.
 */
const AuthorLink = ({ href, ...props }: HTMLAttributes<HTMLElement> & { href?: string }) =>
  href ? <Link data-author href={href} {...props} /> : <div {...props} />

/**
 * A loading placeholder with the same layout as {@link ProjectHeader}.
 */
export const ProjectHeaderSkeleton = () => (
  <div aria-hidden="true" className="flex w-full flex-col gap-6">
    <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center gap-4">
        <Skeleton className={AVATAR_CLASS_NAME} shape="circle" />
        <div className="flex flex-col gap-1">
          <Skeleton className="heading-4 w-56" shape="text" />
          <Skeleton className="h-5 w-28" shape="text" />
        </div>
      </div>
      <div className="flex justify-end">
        <ProjectHeaderActionsSkeleton />
      </div>
    </div>
    <Skeleton className="h-12 w-full" shape="text" />
  </div>
)

/**
 * A placeholder for {@link ProjectHeaderActions} while the session loads.
 */
export const ProjectHeaderActionsSkeleton = () => <Skeleton className="h-6 w-16" />
