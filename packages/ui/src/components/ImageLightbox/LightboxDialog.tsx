"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid"
import Image from "next/image"
import { Activity, useEffect } from "react"
import { cn, getAspectRatio, type MediaShape } from "../../utils"
import { Dialog } from "../Dialog/Dialog"

/**
 * `width` and `height` give the dialog the image's shape before it loads
 */
export interface LightboxImage extends MediaShape {
  src: string
  /**
   * Also the dialog title
   */
  alt: string
}

/**
 * The dialog is at most `max-w-5xl` (1024px) wide
 */
const IMAGE_SIZES = "(min-width: 1024px) 1024px, 100vw"

const NAV_BUTTON_CLASS_NAME =
  "-translate-y-1/2 absolute top-1/2 cursor-pointer rounded-full bg-white/80 p-2 text-gray-900 shadow transition-colors hover:bg-white"

/**
 * Props for the {@link LightboxDialog} component.
 */
export interface LightboxDialogProps {
  /**
   * Every image the user can step through. Previous and next buttons show when there are 2 or more.
   */
  images: LightboxImage[]
  /**
   * The image to show
   */
  index: number
  open: boolean
  onIndexChange: (index: number) => void
  onClose: () => void
}

/**
 * A controlled dialog that shows full, uncropped images. The arrow buttons and arrow keys step
 * through `images`, looping at each end.
 */
export const LightboxDialog = ({
  images,
  index,
  open,
  onIndexChange,
  onClose,
}: LightboxDialogProps) => {
  const image = images[index]
  const hasNav = images.length > 1

  const wrap = (to: number) => (to + images.length) % images.length
  const step = (by: number) => onIndexChange(wrap(index + by))
  // Neighbours stay mounted so a step shows a loaded image
  const mounted = new Set([wrap(index - 1), index, wrap(index + 1)])

  useEffect(() => {
    if (!open || !hasNav) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") step(-1)
      if (event.key === "ArrowRight") step(1)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  })

  return (
    <Dialog className="max-w-5xl" onClose={onClose} open={open && !!image} title={image?.alt}>
      {image && (
        <div className="relative">
          {images.map(
            (item, itemIndex) =>
              mounted.has(itemIndex) && (
                <Activity key={item.src} mode={itemIndex === index ? "visible" : "hidden"}>
                  <div
                    className="relative mx-auto w-full overflow-hidden rounded-lg bg-gray-100"
                    // Caps the height at 70dvh
                    style={{
                      aspectRatio: getAspectRatio(item),
                      maxWidth: `calc(70dvh * ${getAspectRatio(item)})`,
                    }}
                  >
                    <Image
                      alt={item.alt}
                      className="size-full object-contain"
                      // Not `fill`: it warns when a hidden neighbour loads at 0 height
                      height={item.height ?? 1000}
                      // Lazy skips hidden neighbours, and eager would load while closed
                      loading={open ? "eager" : "lazy"}
                      sizes={IMAGE_SIZES}
                      src={item.src}
                      width={item.width ?? 1000}
                    />
                  </div>
                </Activity>
              ),
          )}
          {hasNav && (
            <>
              <button
                aria-label="Previous image"
                className={cn(NAV_BUTTON_CLASS_NAME, "left-2")}
                onClick={() => step(-1)}
                type="button"
              >
                <ChevronLeftIcon className="size-5" />
              </button>
              <button
                aria-label="Next image"
                className={cn(NAV_BUTTON_CLASS_NAME, "right-2")}
                onClick={() => step(1)}
                type="button"
              >
                <ChevronRightIcon className="size-5" />
              </button>
            </>
          )}
        </div>
      )}
      {image && hasNav && (
        <p aria-live="polite" className="text-center text-sm text-gray-500">
          {index + 1} / {images.length}
        </p>
      )}
    </Dialog>
  )
}
