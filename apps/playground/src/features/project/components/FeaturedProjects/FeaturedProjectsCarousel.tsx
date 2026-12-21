"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { type MouseEvent, useEffect, useRef, useState } from "react"

import { projectCardVariants } from "@/features/project/components/ProjectCard/ProjectCard.variants"
import { Routes } from "@/lib/routes"
import type { Project } from "@/payload/payload-types"

/**
 * How long a slide stays in focus before the carousel advances on its own
 */
const AUTO_ADVANCE_MS = 5000

/**
 * How far the pointer must move before a click on a slide counts as a swipe, not a link click
 */
const DRAG_THRESHOLD_PX = 10

/**
 * Scrolls the given carousel track so the slide at the given index is centred.
 *
 * @param track The carousel's scrollable track.
 * @param index The index of the slide to scroll to.
 * @param smooth Whether to scroll smoothly, false for reduced-motion users.
 */
const scrollSlideToCentre = (track: HTMLElement, index: number, smooth: boolean) => {
  const slide = track.children[index]
  if (!(slide instanceof HTMLElement)) return
  const trackRect = track.getBoundingClientRect()
  const slideRect = slide.getBoundingClientRect()
  const delta = slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2)
  track.scrollBy({ behavior: smooth ? "smooth" : "instant", left: delta })
}

/**
 * Props for the {@link FeaturedProjectsCarousel} component
 */
export interface FeaturedProjectsCarouselProps {
  /**
   * The featured projects, newest first
   */
  projects: Omit<Project, "pageContent">[]
}

/**
 * A self-advancing carousel of featured projects. The active slide is centred and sharp while the
 * neighbouring slides blur out, and everything past the content container fades toward the page
 * edges. The bars below the track jump to a slide, and the arrows step back and forward.
 *
 * @param projects The featured projects, newest first.
 * @returns a featured projects carousel
 */
export const FeaturedProjectsCarousel = ({ projects }: FeaturedProjectsCarouselProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const { overlay, title } = projectCardVariants()

  const count = projects.length

  /**
   * Scrolls the track so the slide at the given index is centred.
   *
   * @param index The index of the slide to scroll to.
   */
  const goTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    scrollSlideToCentre(track, index, !reducedMotion)
  }

  /**
   * Lets a drag that started on a slide scroll the track instead of opening the project.
   *
   * @param event The link's click event.
   */
  const handleSlideClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const start = dragStartRef.current
    dragStartRef.current = null
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > DRAG_THRESHOLD_PX) {
      event.preventDefault()
    }
  }

  // Keep the active slide in sync with the track's scroll position, so swiping, keyboard
  // scrolling and button navigation all update the arrows, bars and blurring.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    let frame: number | null = null
    const update = () => {
      frame = null
      const trackRect = track.getBoundingClientRect()
      const centre = trackRect.left + trackRect.width / 2
      let nearest = 0
      let nearestDistance = Number.POSITIVE_INFINITY
      for (let i = 0; i < track.children.length; i++) {
        const child = track.children[i]
        if (!(child instanceof HTMLElement)) continue
        const childRect = child.getBoundingClientRect()
        const distance = Math.abs(childRect.left + childRect.width / 2 - centre)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearest = i
        }
      }
      setActiveIndex(nearest)
    }
    const onScroll = () => {
      if (frame === null) {
        frame = requestAnimationFrame(update)
      }
    }

    track.addEventListener("scroll", onScroll, { passive: true })
    update()
    return () => {
      track.removeEventListener("scroll", onScroll)
      if (frame !== null) {
        cancelAnimationFrame(frame)
      }
    }
  }, [])

  // Advance to the next slide automatically, pausing while the section is hovered or focused.
  useEffect(() => {
    if (isPaused || count < 2) return
    const id = setInterval(() => {
      const track = trackRef.current
      if (!track) return
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      scrollSlideToCentre(track, (activeIndex + 1) % count, !reducedMotion)
    }, AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [activeIndex, count, isPaused])

  return (
    <section
      aria-label="Featured projects"
      aria-roledescription="carousel"
      className="flex w-full flex-col pt-6 md:pb-15"
      onBlurCapture={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onPointerEnter={() => setIsPaused(true)}
      onPointerLeave={() => setIsPaused(false)}
    >
      <p className="font-cartograph text-base font-semibold md:text-lg">
        {/** biome-ignore lint/suspicious/noCommentText: the // is not for a comment */}
        <span className="text-primary">// </span>Featured
      </p>

      {/* Full bleed, so the slides can extend past the content container's edges */}
      <div className="relative -mx-4 mt-8 md:-mx-12 lg:-mx-20">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-linear-to-r from-white to-transparent md:w-12 lg:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 bg-linear-to-l from-white to-transparent md:w-12 lg:w-20" />

        <button
          aria-label="Previous slide"
          className="absolute top-1/2 left-6 z-20 grid size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:left-14 lg:left-24"
          onClick={() => goTo((activeIndex - 1 + count) % count)}
          type="button"
        >
          <ChevronLeftIcon className="size-5" />
        </button>
        <button
          aria-label="Next slide"
          className="absolute top-1/2 right-6 z-20 grid size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:right-14 lg:right-24"
          onClick={() => goTo((activeIndex + 1) % count)}
          type="button"
        >
          <ChevronRightIcon className="size-5" />
        </button>

        {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks the scrollable track as a group */}
        <div
          aria-label="Slides"
          className="flex touch-manipulation [scrollbar-width:none] gap-24 overflow-x-auto overscroll-x-contain px-[max(1rem,calc((100%-43rem)/2))] py-4 [&::-webkit-scrollbar]:hidden"
          onPointerDown={(event) => {
            dragStartRef.current = { x: event.clientX, y: event.clientY }
          }}
          ref={trackRef}
          role="group"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the track is natively scrollable and focusable so keyboard users can scroll it, per the WAI-ARIA carousel pattern
          tabIndex={0}
        >
          {projects.map((project, index) => {
            const isActive = index === activeIndex
            const image = typeof project.coverImage === "object" ? project.coverImage : undefined
            return (
              // biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks each slide as a group
              <div
                aria-label={`${index + 1} of ${count}`}
                aria-roledescription="slide"
                className={cn(
                  "relative aspect-[7/5] w-[min(43rem,calc(100vw-2rem))] shrink-0 snap-center transition-[filter] duration-500",
                  isActive ? "" : "blur-md",
                )}
                key={project.id}
                role="group"
              >
                <IntentPrefetchLink
                  className="block h-full w-full"
                  href={Routes.PROJECTS.ID(project.id)}
                  onClick={handleSlideClick}
                >
                  {image?.url && (
                    <LazyImage
                      alt={project.name}
                      className="object-cover"
                      containerClassName="h-full w-full"
                      fill
                      focalPoint={{ focalX: image.focalX, focalY: image.focalY }}
                      sizes="(min-width: 45rem) 43rem, calc(100vw - 2rem)"
                      src={image.url}
                    />
                  )}
                  <div
                    className={cn(
                      overlay(),
                      "transition-opacity duration-500",
                      isActive ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <span className={title()}>{project.name}</span>
                  </div>
                </IntentPrefetchLink>
              </div>
            )
          })}
        </div>
      </div>

      <p aria-live="polite" className="sr-only" role="status">
        Slide {activeIndex + 1} of {count}
      </p>

      <div className="mt-4 flex items-center justify-center gap-2">
        {projects.map((project, index) => (
          <button
            aria-current={index === activeIndex ? "true" : undefined}
            aria-label={`Go to slide ${index + 1}`}
            className="touch-manipulation py-2.5"
            key={project.id}
            onClick={() => goTo(index)}
            type="button"
          >
            <span
              className={cn(
                "block h-1 w-16 rounded-full transition-all",
                index === activeIndex
                  ? "scale-y-100 bg-gray-900"
                  : "scale-y-50 bg-gray-400 hover:bg-gray-500",
              )}
            />
          </button>
        ))}
      </div>
    </section>
  )
}
