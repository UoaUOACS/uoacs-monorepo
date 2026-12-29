"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { type MouseEvent, useEffect, useRef, useState } from "react"

import { projectCardVariants } from "@/features/project/components/ProjectCard/ProjectCard.variants"
import { Routes } from "@/lib/routes"
import type { FeaturedProject } from "./FeaturedProjects.types"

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
 * @returns How far the track scrolled, zero when it was already centred on the slide.
 */
const scrollSlideToCentre = (track: HTMLElement, index: number, smooth: boolean) => {
  const slide = track.children[index]
  if (!(slide instanceof HTMLElement)) return 0
  const trackRect = track.getBoundingClientRect()
  const slideRect = slide.getBoundingClientRect()
  const delta = slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2)
  track.scrollBy({ behavior: smooth ? "smooth" : "instant", left: delta })
  return delta
}

/**
 * Props for the {@link FeaturedProjectsCarousel} component
 */
export interface FeaturedProjectsCarouselProps {
  /**
   * The featured projects, newest first, stripped to the fields the carousel renders
   */
  projects: FeaturedProject[]
}

/**
 * A self-advancing carousel of featured projects. The active slide is centred and sharp while the
 * neighbouring slides sit shorter and blurred. The bars below the track jump to a slide and the
 * arrows step back and forward. Rotation pauses while the centred card is hovered or the section
 * holds keyboard focus, and never starts for reduced-motion users.
 *
 * @param projects The featured projects, newest first.
 * @returns a featured projects carousel
 */
export const FeaturedProjectsCarousel = ({ projects }: FeaturedProjectsCarouselProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  // True while the track is scrolling to a slide the carousel chose itself
  const programmaticRef = useRef(false)
  // True while the user is scrolling the track themselves: the rotation holds off until they
  // settle, and settling restarts its timer
  const [manualScroll, setManualScroll] = useState(false)
  // The index the track is scrolling to, resynced with the settled slide below. Kept in a ref so
  // repeated arrow clicks build on it before the scroll has settled into a new active state.
  const targetIndexRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  // The slide the carousel is focused on or moving to. Visual state (size, blur, title) keys on
  // this rather than the settled index, so a card is already at full size when it settles in.
  const [focusIndex, setFocusIndex] = useState(0)
  // Hovering pauses the rotation only on the centred card; hovering the blurred side cards
  // doesn't stop it. Keyboard focus pauses independently.
  const [focused, setFocused] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const isPaused = focused || hoveredIndex === focusIndex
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
    targetIndexRef.current = index
    setFocusIndex(index)
    // A scroll that lands where the track already is fires no scroll events or scrollend
    if (Math.abs(scrollSlideToCentre(track, index, !reducedMotion)) > 1) {
      programmaticRef.current = true
    }
  }

  /**
   * Handles a slide link's click: a swipe scrolls the track, an inactive slide centres itself,
   * and only the active slide opens its project page.
   *
   * @param event The link's click event.
   * @param index The index of the clicked slide.
   * @param isActive Whether the clicked slide is the centred one.
   */
  const handleSlideClick = (
    event: MouseEvent<HTMLAnchorElement>,
    index: number,
    isActive: boolean,
  ) => {
    const start = dragStartRef.current
    dragStartRef.current = null
    // Keyboard activation reports no pointer position (detail 0), so it can never be a swipe
    if (event.detail === 0) return
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > DRAG_THRESHOLD_PX) {
      event.preventDefault()
      return
    }
    if (!isActive) {
      event.preventDefault()
      goTo(index)
    }
  }

  // Keep the visible focus and the settled state in sync with the track's scroll. While the user
  // scrolls themselves, a live pass moves the focus to the nearest slide so passing cards blur and
  // sharpen; while the carousel scrolls to a slide it chose, that pass is skipped so the cards in
  // between don't flash. A full resync runs when scrolling settles and on mount, which covers
  // returning to a page that was left mid-scroll.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const nearestIndex = () => {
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
      return nearest
    }

    const update = () => {
      const nearest = nearestIndex()
      setActiveIndex(nearest)
      targetIndexRef.current = nearest
      setFocusIndex(nearest)
      programmaticRef.current = false
      setManualScroll(false)
    }

    let frame: number | null = null
    const onScroll = () => {
      if (programmaticRef.current || frame !== null) return
      setManualScroll(true)
      frame = requestAnimationFrame(() => {
        frame = null
        setFocusIndex(nearestIndex())
      })
    }

    // Scrollend fires once scrolling settles; fall back to debounced scroll where unsupported
    if ("onscrollend" in HTMLElement.prototype) {
      track.addEventListener("scrollend", update)
      track.addEventListener("scroll", onScroll, { passive: true })
      update()
      return () => {
        track.removeEventListener("scrollend", update)
        track.removeEventListener("scroll", onScroll)
        if (frame !== null) {
          cancelAnimationFrame(frame)
        }
      }
    }

    let timeout: ReturnType<typeof setTimeout> | undefined
    const onScrollDebounced = () => {
      clearTimeout(timeout)
      onScroll()
      timeout = setTimeout(update, 100)
    }
    track.addEventListener("scroll", onScrollDebounced, { passive: true })
    update()
    return () => {
      track.removeEventListener("scroll", onScrollDebounced)
      clearTimeout(timeout)
    }
  }, [])

  useEffect(() => {
    if (isPaused || manualScroll || count < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => {
      const track = trackRef.current
      if (!track) return
      // Skip ticks that land mid-transition; a fresh one starts after the next settle
      if (targetIndexRef.current !== activeIndex) return
      const next = (activeIndex + 1) % count
      setFocusIndex(next)
      // Same guard as in goTo: an already-centred target fires no scroll to clear the flag
      if (Math.abs(scrollSlideToCentre(track, next, true)) > 1) {
        programmaticRef.current = true
      }
      targetIndexRef.current = next
    }, AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [activeIndex, count, isPaused, manualScroll])

  // The home page hides the whole section under two projects; this only guards its own renders
  if (count === 0) return null

  return (
    <section
      aria-label="Featured projects"
      aria-roledescription="carousel"
      className="flex w-full flex-col pt-6 md:pb-15"
      onBlurCapture={() => setFocused(false)}
      onFocusCapture={(event) => {
        // Only keyboard focus pauses the rotation; a clicked control keeps focus without
        // :focus-visible, so mouse users' clicks don't leave the carousel stopped
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
          setFocused(true)
        }
      }}
    >
      <p className="font-cartograph text-base font-semibold md:text-lg">
        {/** biome-ignore lint/suspicious/noCommentText: the // is not for a comment */}
        <span className="text-primary">// </span>Featured
      </p>

      {/* Full bleed, so the slides can extend past the content container's edges */}
      <div className="relative -mx-4 mt-8 md:-mx-12 lg:-mx-20">
        {count > 1 && (
          <button
            aria-label="Previous slide"
            className="absolute top-1/2 left-6 z-20 hidden size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:left-14 md:grid lg:left-24"
            onClick={() => goTo((targetIndexRef.current - 1 + count) % count)}
            type="button"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        )}
        {count > 1 && (
          <button
            aria-label="Next slide"
            className="absolute top-1/2 right-6 z-20 hidden size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:right-14 md:grid lg:right-24"
            onClick={() => goTo((targetIndexRef.current + 1) % count)}
            type="button"
          >
            <ChevronRightIcon className="size-5" />
          </button>
        )}

        {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks the scrollable track as a group */}
        <div
          aria-label="Slides"
          className="flex touch-manipulation snap-x snap-mandatory [scrollbar-width:none] items-center gap-24 overflow-x-auto overscroll-x-contain px-[max(1rem,calc((100%-43rem)/2))] py-4 [&::-webkit-scrollbar]:hidden"
          onKeyDown={(event) => {
            // Modified arrows belong to the browser, e.g. Alt/Cmd+Left goes back
            if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
            event.preventDefault()
            const delta = event.key === "ArrowRight" ? 1 : -1
            const next = (focusIndex + delta + count) % count
            goTo(next)
            // Focus follows the slide, so the ring and screen readers stay with the centred
            // card; preventScroll keeps the browser from fighting the carousel's own centring
            const link = trackRef.current?.children[next]?.querySelector("a")
            if (link instanceof HTMLElement) {
              link.focus({ preventScroll: true })
            }
          }}
          onPointerCancel={() => {
            dragStartRef.current = null
          }}
          onPointerDown={(event) => {
            dragStartRef.current = { x: event.clientX, y: event.clientY }
          }}
          ref={trackRef}
          role="group"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the track is natively scrollable and focusable so keyboard users can scroll it, per the WAI-ARIA carousel pattern
          tabIndex={0}
        >
          {projects.map((project, index) => {
            const isFront = index === focusIndex
            const image = project.coverImage
            return (
              // biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks each slide as a group
              <div
                aria-label={`${index + 1} of ${count}`}
                aria-roledescription="slide"
                className={cn(
                  "group relative aspect-[7/5] w-[min(43rem,calc(100vw-2rem))] shrink-0 snap-center overflow-hidden motion-safe:transition-transform motion-safe:duration-300",
                  isFront ? "" : "scale-y-80",
                )}
                key={project.id}
                onFocus={(event) => {
                  // Only keyboard focus centres the slide; a mouse click already did it, and
                  // IntentPrefetchLink owns the link's own focus handlers
                  if (
                    event.target instanceof HTMLElement &&
                    event.target.matches(":focus-visible")
                  ) {
                    goTo(index)
                  }
                }}
                onPointerEnter={() => setHoveredIndex(index)}
                onPointerLeave={() => {
                  setHoveredIndex((current) => (current === index ? null : current))
                }}
                role="group"
              >
                <IntentPrefetchLink
                  className="block h-full w-full"
                  href={Routes.PROJECTS.ID(project.id)}
                  onClick={(event) => handleSlideClick(event, index, index === activeIndex)}
                >
                  {/* The link's text names the slide, so the image itself is decorative */}
                  {image?.url && (
                    <LazyImage
                      alt=""
                      className={cn(
                        "object-cover motion-safe:transition-[filter,opacity]",
                        isFront ? "" : "blur-2xl",
                      )}
                      containerClassName={cn(
                        "h-full w-full",
                        // The hover zoom lives on the container so its animation can never ride
                        // along on the blur's over-scale when a slide becomes active
                        isFront && "transition-transform duration-300 group-hover:scale-105",
                      )}
                      fill
                      focalPoint={image.focalPoint}
                      // The first slide is likely the section's largest paint
                      priority={index === 0}
                      sizes="(min-width: 45rem) 43rem, calc(100vw - 2rem)"
                      src={image.url}
                    />
                  )}
                  <div
                    className={cn(
                      overlay(),
                      "transition-opacity duration-500",
                      // Only the centred card shows its title: the base overlay reveals itself
                      // on hover, focus and touch, which is suppressed for the side slides
                      isFront
                        ? "opacity-100"
                        : "opacity-0 group-hover:opacity-0 group-has-focus-visible:opacity-0 pointer-coarse:opacity-0",
                    )}
                  >
                    <span className={title()}>{project.name}</span>
                  </div>
                  {/* The focus ring paints above the image and gradient, and shows while the
                      slide's link has keyboard focus */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden inset-ring-2 inset-ring-black group-has-focus-visible:block"
                  />
                </IntentPrefetchLink>
              </div>
            )
          })}
        </div>
      </div>

      <p aria-live={isPaused ? "polite" : "off"} className="sr-only" role="status">
        Slide {activeIndex + 1} of {count}
      </p>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {projects.map((project, index) => (
            <button
              aria-current={index === focusIndex ? "true" : undefined}
              aria-label={`Go to slide ${index + 1}`}
              className="touch-manipulation py-2.5"
              key={project.id}
              onClick={() => goTo(index)}
              type="button"
            >
              <span
                className={cn(
                  "block h-1 w-10 rounded-full transition-all md:w-16",
                  index === focusIndex
                    ? "scale-y-100 bg-gray-900"
                    : "scale-y-50 bg-gray-400 hover:bg-gray-500",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
