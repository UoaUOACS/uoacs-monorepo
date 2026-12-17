import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { cn } from "tailwind-variants"
import AwardIcon from "@/features/project/components/AwardIcon/AwardIcon"
import { LikeButton } from "@/features/project/components/LikeButton/LikeButton"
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
    anonymous,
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
        <LikeButton
          className={likesGroup()}
          countClassName={likesCount()}
          iconClassName={heartIcon()}
          isLiked={liked}
          likes={likes}
          projectID={id}
        />
        {anonymous && (
          <span className="inline-flex items-center gap-1.5">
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

      <ProjectCardMenu className={menu()} isOwner={isOwner} projectID={id} />
    </div>
  )
}
