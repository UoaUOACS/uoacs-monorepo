"use client"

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
import { validateGithubURL, validateWebsiteURL } from "@/features/project/helpers/links"
import { withForm } from "@/lib/form/useAppForm"
import { Slugs } from "@/lib/payload/slugs"

const { base, content, blocks } = projectPageVariants()

/**
 * The link as save stores it: trimmed, and `null` when it is empty or not valid
 */
const toSavedLink = (url: string, validate: (url: string) => true | string) => {
  const trimmed = url.trim()
  return trimmed && validate(trimmed) === true ? trimmed : null
}

/**
 * The unsaved project as its page will show it, but with no author link
 */
export const ProjectPreview = withForm({
  ...projectFormOptions,
  props: {
    author: {} as ProjectAuthor,
    media: {} as MediaLookup,
  },
  render: function Render({ form, author, media }) {
    const { name, summary, collaborators, github, website, pageContent, imageTitles } = useSelector(
      form.store,
      (state) => state.values,
    )

    return (
      <article className={base()}>
        <ProjectHeader
          collaborators={collaborators}
          project={{ name, summary, author }}
          removeAuthorLink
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
