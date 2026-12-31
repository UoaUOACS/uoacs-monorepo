"use client"

import { HeartIcon } from "@heroicons/react/24/outline"
import { useSelector } from "@tanstack/react-form"
import { ImageGridBlockView } from "@/features/project/components/BlockViews/ImageGridBlockView"
import { TextBlockView } from "@/features/project/components/BlockViews/TextBlockView"
import {
  type ProjectAuthor,
  ProjectHeader,
} from "@/features/project/components/ProjectHeader/ProjectHeader"
import { ProjectLinks } from "@/features/project/components/ProjectLinks/ProjectLinks"
import { projectPageVariants } from "@/features/project/components/ProjectPage/ProjectPage.variants"
import {
  isEmptyBlock,
  type MediaLookup,
  projectFormOptions,
  toGridImages,
} from "@/features/project/editor/projectForm.options"
import { formatLikes } from "@/features/project/helpers/format"
import { validateGithubURL, validateWebsiteURL } from "@/features/project/helpers/links"
import { withForm } from "@/lib/form/useAppForm"
import { Slugs } from "@/lib/payload/slugs"

const { base, content, blocks } = projectPageVariants()

/**
 * A static like display for the unsaved project, which cannot be liked yet. Shows the saved like
 * count, so the preview does not misreport it. Matches the classes the page's `LikeButton`
 * renders with.
 */
const LikePreview = ({ likeCount }: { likeCount: number }) => (
  <span className="flex items-center gap-1">
    <HeartIcon aria-hidden="true" className="size-6 stroke-2 text-gray-900" />
    <span className="text-sm font-medium text-gray-500">{formatLikes(likeCount)}</span>
  </span>
)

/**
 * The link as save stores it: trimmed, and `null` when it is empty or not valid
 */
const toSavedLink = (url: string, validate: (url: string) => true | string) => {
  const trimmed = url.trim()
  return trimmed && validate(trimmed) === true ? trimmed : null
}

/**
 * The unsaved project as its page will show it, but with no author or tag links
 */
export const ProjectPreview = withForm({
  ...projectFormOptions,
  props: {
    author: {} as ProjectAuthor,
    media: {} as MediaLookup,
    /**
     * The project's saved like count, shown as the preview's static like display
     */
    likeCount: 0,
  },
  render: function Render({ form, author, media, likeCount }) {
    const {
      name,
      summary,
      collaborators,
      hackathon,
      tags,
      github,
      website,
      pageContent,
      imageTitles,
      unfinished,
      anonymous,
    } = useSelector(form.store, (state) => state.values)

    return (
      <article className={base()}>
        <ProjectHeader
          actions={<LikePreview likeCount={likeCount} />}
          collaborators={anonymous ? [] : collaborators}
          project={{
            name,
            summary,
            hackathon: hackathon.trim() || null,
            tags,
            author: anonymous ? null : author,
            unfinished,
            anonymous,
          }}
          removeLinks
        />
        <div className={content()}>
          <ProjectLinks
            project={{
              github: toSavedLink(github, validateGithubURL),
              website: toSavedLink(website, validateWebsiteURL),
            }}
          />
          <div className={blocks()}>
            {/* Save skips empty blocks, so the page will not show them */}
            {pageContent
              .filter((block) => !isEmptyBlock(block))
              .map((block) =>
                block.blockType === Slugs.Blocks.TEXT ? (
                  <TextBlockView content={block.content} key={block._key} />
                ) : (
                  <ImageGridBlockView
                    images={toGridImages(block.images, media, imageTitles)}
                    key={block._key}
                  />
                ),
              )}
          </div>
        </div>
      </article>
    )
  },
})
