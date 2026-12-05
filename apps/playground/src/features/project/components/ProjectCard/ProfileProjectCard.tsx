import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import AwardIcon from "@/features/project/components/AwardIcon/AwardIcon"
import { LikeButton } from "@/features/project/components/LikeButton/LikeButton"
import { COLLABORATORS_MAX_STACKED_AVATARS } from "@/features/project/project.constants"
import { Routes } from "@/lib/routes"
import type { ProjectCardVariantProps } from "./ProjectCard.types"
import { projectCardVariants } from "./ProjectCard.variants"
import { ProjectCardMenu } from "./ProjectCardMenu"

export const ProfileProjectCard = ({ project, isOwner, className }: ProjectCardVariantProps) => {
  const {
    id,
    title,
    imageURL,
    imageFocalPoint,
    likes,
    liked,
    awardType,
    summary,
    awardEvent,
    collaborators = [],
  } = project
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
    collaboratorsGroup,
    avatarStack,
    avatar,
    collaboratorsCount,
  } = projectCardVariants({ variant: "profile" })

  return (
    <div className={base({ className })}>
      <IntentPrefetchLink className={imageWrapper()} href={Routes.PROJECTS.ID(id)}>
        {imageURL ? (
          <LazyImage
            alt={title}
            className="object-cover!"
            containerClassName="h-full w-full"
            fill
            focalPoint={imageFocalPoint}
            sizes="(min-width: 1024px) 400px, (min-width: 768px) 256px, 100vw"
            src={imageURL}
          />
        ) : null}
      </IntentPrefetchLink>

      <div className={content()}>
        <IntentPrefetchLink className="flex flex-1 flex-col gap-4" href={Routes.PROJECTS.ID(id)}>
          {awardType ? (
            <div className={awardGroup()}>
              <AwardIcon className={awardIcon()} />
              <div>
                <p className={awardTitle()}>{awardType}</p>
                {awardEvent ? <p className={awardSubtitle()}>Awarded at {awardEvent}</p> : null}
              </div>
            </div>
          ) : null}
          <div className={textGroup()}>
            <h3 className={titleStyles()}>{title}</h3>
            {summary ? <p className={description()}>{summary}</p> : null}
          </div>
        </IntentPrefetchLink>
        <div className={footer()}>
          <LikeButton
            className={likesGroup()}
            countClassName={likesCount()}
            iconClassName={heartIcon()}
            isLiked={liked}
            likes={likes}
            projectID={id}
          />
          {collaborators.length > 0 ? (
            <div className={collaboratorsGroup()}>
              <span className={avatarStack()}>
                {collaborators.slice(0, COLLABORATORS_MAX_STACKED_AVATARS).map((member) => (
                  <MemberAvatar
                    className={avatar()}
                    key={member.id}
                    name={member.name}
                    profilePictureURL={member.profilePictureURL}
                    sizes="44px"
                  />
                ))}
              </span>
              <span className={collaboratorsCount()}>
                +{collaborators.length} collaborator{collaborators.length === 1 ? "" : "s"}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <ProjectCardMenu className={menu()} isOwner={isOwner} projectID={id} />
    </div>
  )
}
