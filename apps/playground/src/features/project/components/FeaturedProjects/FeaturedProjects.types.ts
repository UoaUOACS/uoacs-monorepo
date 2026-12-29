import type { FocalPoint } from "@uoacs/ui/utils"

/**
 * The fields the featured carousel renders, stripped of the rest of the record. The carousel is a
 * client component, so its props serialize into the page HTML: the full records would carry the
 * cover's `uploadedBy` member, which would leak a project's author once anonymous projects land.
 */
export interface FeaturedProject {
  /**
   * The project's id
   */
  id: string
  /**
   * The project's name
   */
  name: string
  /**
   * The project's cover image, omitted when it could not be populated
   */
  coverImage?: {
    /**
     * The image's URL
     */
    url: string
    /**
     * Where the image is cropped around
     */
    focalPoint: FocalPoint
  }
}
