import { LightBulbIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage, Tooltip } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import AwardIcon from "@/features/project/components/AwardIcon/AwardIcon"
import { LikeButton } from "@/features/project/components/LikeButton/LikeButton"
import { UNKNOWN_AUTHOR_NAME } from "@/features/project/project.constants"
import { Routes } from "@/lib/routes"
import type { ProjectCardVariantProps } from "./ProjectCard.types"
import { projectCardVariants } from "./ProjectCard.variants"
import { ProjectCardAuthorLink } from "./ProjectCardAuthorLink"
import { ProjectCardMenu } from "./ProjectCardMenu"

export const BaseProjectCard = ({
  project,
  liked,
  isOwner,
  className,
}: ProjectCardVariantProps) => {
  const { id, name, author, coverImage, likeCount, awardType, awardEvent, hackathon, anonymous } =
    project
  const image = coverImage !== null && typeof coverImage === "object" ? coverImage : undefined
  // Matches the profile card's "Awarded at …" line
  const awardLabel = awardType && awardEvent ? `${awardType}, awarded at ${awardEvent}` : awardType
  const visibleAuthor =
    !anonymous && author !== null && typeof author === "object" ? author : undefined
  const authorName = anonymous ? "Anonymous" : (visibleAuthor?.username ?? UNKNOWN_AUTHOR_NAME)
  const profilePicture = visibleAuthor?.profilePicture
  const profilePictureURL =
    typeof profilePicture === "object" ? (profilePicture?.url ?? undefined) : undefined

  const {
    base,
    imageWrapper,
    overlay,
    title: titleStyles,
    footer,
    authorGroup,
    avatar,
    authorName: authorNameStyles,
    statsGroup,
    awardIcon,
    likesGroup,
    heartIcon,
    likesCount,
    menu,
  } = projectCardVariants()

  return (
    // The image and author link separately, as the like button cannot sit inside a link
    <div className={base({ className })}>
      <IntentPrefetchLink className={imageWrapper()} href={Routes.PROJECTS.ID(id)}>
        {image?.url ? (
          <LazyImage
            alt={name}
            className="object-cover!"
            containerClassName="h-full w-full"
            fill
            focalPoint={{ focalX: image.focalX, focalY: image.focalY }}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            src={image.url}
          />
        ) : null}

        <div className={overlay()}>
          <span className={titleStyles()}>{name}</span>
        </div>
      </IntentPrefetchLink>

      <ProjectCardMenu className={menu()} isOwner={isOwner} projectID={id} />

      <div className={footer()}>
        <ProjectCardAuthorLink className={authorGroup()} username={visibleAuthor?.username}>
          <MemberAvatar className={avatar()} profilePictureURL={profilePictureURL} sizes="1.5rem" />
          <span className={authorNameStyles()}>{authorName}</span>
        </ProjectCardAuthorLink>

        <div className={statsGroup()}>
          {hackathon && (
            <Tooltip align="end" content={hackathon}>
              <LightBulbIcon aria-hidden="true" className={cn(awardIcon(), "h-4.5 w-4.5")} />
            </Tooltip>
          )}
          {awardLabel && (
            <Tooltip align="end" content={awardLabel}>
              <AwardIcon className={cn(awardIcon(), "h-4.5 w-4.5")} />
            </Tooltip>
          )}
          <LikeButton
            className={likesGroup()}
            countClassName={likesCount()}
            iconClassName={cn(heartIcon(), "h-4 w-4")}
            isLiked={liked}
            likes={likeCount ?? 0}
            projectID={id}
          />
        </div>
      </div>
    </div>
  )
}
