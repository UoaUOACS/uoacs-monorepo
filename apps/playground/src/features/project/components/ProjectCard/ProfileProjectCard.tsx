import { LightBulbIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import AwardIcon from "@/features/project/components/AwardIcon/AwardIcon"
import { LikeButton } from "@/features/project/components/LikeButton/LikeButton"
import { UNKNOWN_AUTHOR_NAME } from "@/features/project/project.constants"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Routes } from "@/lib/routes"
import type { ProjectCardVariantProps } from "./ProjectCard.types"
import { projectCardVariants } from "./ProjectCard.variants"
import { ProjectCardMenu } from "./ProjectCardMenu"

export const ProfileProjectCard = ({
  project,
  liked,
  isOwner,
  profileMemberID,
  className,
}: ProjectCardVariantProps) => {
  const { id, name, author, coverImage, likeCount, awardType, summary, awardEvent, hackathon } =
    project
  const [authorSummary] = toMemberSummaries([author])
  const isCollaboration = profileMemberID !== undefined && profileMemberID !== getRelationID(author)
  const image = typeof coverImage === "object" ? coverImage : undefined
  const isDraft = project._status === "draft"
  // A draft has no public page yet, so it opens in the editor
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
    avatar,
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
            <MemberAvatar
              className={avatar()}
              name={authorSummary?.name ?? UNKNOWN_AUTHOR_NAME}
              profilePictureURL={authorSummary?.profilePictureURL}
              sizes="2.75rem"
            />
            <span className={authorLabel()}>
              By <span className="font-semibold">{authorSummary?.name ?? UNKNOWN_AUTHOR_NAME}</span>
            </span>
            {/* The profile's member worked on someone else's project */}
            {isCollaboration ? <span className={roleBadge()}>Collaborator</span> : null}
          </div>
        </div>
      </div>

      <ProjectCardMenu className={menu()} isDraft={isDraft} isOwner={isOwner} projectID={id} />
    </div>
  )
}