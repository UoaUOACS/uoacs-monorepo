import { LightBulbIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { cn } from "tailwind-variants"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import AwardIcon from "@/features/project/components/AwardIcon/AwardIcon"
import { LikeButton } from "@/features/project/components/LikeButton/LikeButton"
import {
  COLLABORATORS_MAX_STACKED_AVATARS,
  UNKNOWN_AUTHOR_NAME,
} from "@/features/project/project.constants"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Routes } from "@/lib/routes"
import type { ProjectCardVariantProps } from "./ProjectCard.types"
import { projectCardVariants } from "./ProjectCard.variants"
import { ProjectCardAuthorLink } from "./ProjectCardAuthorLink"
import { ProjectCardMenu } from "./ProjectCardMenu"

export const ProfileProjectCard = ({
  project,
  liked,
  isOwner,
  profileMemberID,
  className,
}: ProjectCardVariantProps) => {
  const {
    id,
    name,
    author,
    coverImage,
    likeCount,
    awardType,
    summary,
    awardEvent,
    hackathon,
    anonymous,
  } = project
  // The author is null when an anonymous project shows to anyone but its author
  const [authorSummary] = toMemberSummaries(author ? [author] : [])
  const authorName = authorSummary?.name ?? (anonymous ? "Anonymous" : UNKNOWN_AUTHOR_NAME)
  const collaborators = toMemberSummaries(project.collaborators)
  const isCollaboration =
    profileMemberID !== undefined && (!author || profileMemberID !== getRelationID(author))
  const image = coverImage !== null && typeof coverImage === "object" ? coverImage : undefined
  const isDraft = project._status === "draft"
  // A draft has no public page yet so it opens in the editor
  const href = isDraft ? Routes.PROJECTS.EDIT(id) : Routes.PROJECTS.ID(id)
  const {
    base,
    imageWrapper,
    menu,
    title: titleStyles,
    awardIcon,
    likesGroup,
    heartIcon,
    likesCount,
    content,
    textGroup,
    description,
    awardGroup,
    awardTitle,
    awardSubtitle,
    footer,
    authorGroup,
    authorLink,
    avatarStack,
    avatar,
    collaboratorAvatar,
    authorLabel,
    roleBadge,
  } = projectCardVariants({ variant: "profile" })

  return (
    <div className={base({ className })}>
      <IntentPrefetchLink className={imageWrapper()} href={href}>
        {image?.url ? (
          <LazyImage
            alt={name}
            className="object-cover!"
            containerClassName="h-full w-full"
            fill
            focalPoint={{ focalX: image.focalX, focalY: image.focalY }}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 256px, 100vw"
            src={image.url}
          />
        ) : null}
      </IntentPrefetchLink>

      <div className={content()}>
        <IntentPrefetchLink className="flex flex-1 flex-col gap-4" href={href}>
          {hackathon || awardType ? (
            <div className={awardGroup({ className: "flex-col" })}>
              {hackathon ? (
                <div className="flex items-start gap-2">
                  <LightBulbIcon aria-hidden="true" className={awardIcon()} />
                  <p className={awardTitle()}>{hackathon}</p>
                </div>
              ) : null}
              {awardType ? (
                <div className="flex items-start gap-2">
                  <AwardIcon className={awardIcon()} />
                  <div>
                    <p className={awardTitle()}>{awardType}</p>
                    {awardEvent ? <p className={awardSubtitle()}>Awarded at {awardEvent}</p> : null}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
          <div className={textGroup()}>
            <h3 className={titleStyles()}>{name}</h3>
            {summary ? <p className={description()}>{summary}</p> : null}
            {anonymous && (
              <span className="mt-3 inline-flex items-center gap-1.5">
                <svg
                  aria-hidden="true"
                  className={cn(heartIcon(), "shrink-0")}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  viewBox="0 0 24 24"
                  xmlns="http://w3.org"
                >
                  <path
                    d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={likesCount()}>Anonymous</span>
              </span>
            )}
          </div>
        </IntentPrefetchLink>
        <div className={footer()}>
          {/* Only published projects can be liked */}
          {!isDraft && (
            <LikeButton
              className={likesGroup()}
              countClassName={likesCount()}
              iconClassName={heartIcon()}
              isLiked={liked}
              likes={likeCount ?? 0}
              projectID={id}
            />
          )}
          <div className={authorGroup()}>
            <ProjectCardAuthorLink className={authorLink()} username={authorSummary?.username}>
              <span className={avatarStack()}>
                {/* Laid out in reverse, so the author comes first and on top */}
                {collaborators
                  .slice(0, COLLABORATORS_MAX_STACKED_AVATARS)
                  .reverse()
                  .map((member) => (
                    <MemberAvatar
                      className={collaboratorAvatar()}
                      key={member.id}
                      profilePictureURL={member.profilePictureURL}
                      sizes="2rem"
                    />
                  ))}
                <MemberAvatar
                  className={avatar()}
                  profilePictureURL={authorSummary?.profilePictureURL}
                  sizes="2.75rem"
                />
              </span>
              <span className={authorLabel()}>
                <span className="truncate">
                  By{" "}
                  <span className="font-semibold group-hover/author:underline">{authorName}</span>
                </span>
                {collaborators.length > 0 ? (
                  <span className="shrink-0">
                    +{collaborators.length} other{collaborators.length === 1 ? "" : "s"}
                  </span>
                ) : null}
              </span>
            </ProjectCardAuthorLink>
            {/* The profile's member worked on someone else's project */}
            {isCollaboration ? <span className={roleBadge()}>Collaborator</span> : null}
          </div>
        </div>
      </div>

      <ProjectCardMenu className={menu()} isDraft={isDraft} isOwner={isOwner} projectID={id} />
    </div>
  )
}
