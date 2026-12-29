"use client"

import { useSelector } from "@tanstack/react-form"
import { getTabPanelProps } from "@uoacs/ui"
import { toast } from "@uoacs/ui/toast"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Activity, useEffect, useId, useLayoutEffect, useRef, useState, useTransition } from "react"
import { type SaveProjectResult, saveProject } from "@/features/project/actions/saveProject"
import type { ProjectAuthor } from "@/features/project/components/ProjectHeader/ProjectHeader"
import {
  type BlockValue,
  type EditProjectValues,
  isEmptyBlock,
  type MediaLookup,
  type ProjectSubmitMeta,
  projectFormOptions,
  setSaveErrors,
  toSaveInput,
} from "@/features/project/editor/projectForm.options"
import { preloadRichTextEditor } from "@/lib/form/fields/RichTextField"
import { submitForm } from "@/lib/form/flush"
import { useAppForm } from "@/lib/form/useAppForm"
import { Slugs } from "@/lib/payload/slugs"
import { Routes } from "@/lib/routes"
import { blockElementID } from "./Blocks/BlockFrame"
import { BlockList, preloadReorderList } from "./Blocks/BlockList"
import { type EditorMode, ProjectEditorToolbar } from "./ProjectEditorToolbar"
import { ProjectHeaderEditor } from "./ProjectHeaderEditor/ProjectHeaderEditor"
import { ProjectLinksEditor } from "./ProjectLinksEditor/ProjectLinksEditor"
import { ProjectPreview } from "./ProjectPreview"
import { SaveErrorSummary } from "./SaveErrorSummary"
import { UnsavedChangesGuard } from "./UnsavedChangesGuard"

const SAVE_ERROR_MESSAGES: Record<Extract<SaveProjectResult, { ok: false }>["error"], string> = {
  invalid: "Fix the highlighted fields",
  unauthenticated: "Sign in again to save",
  unavailable: "We could not check your session. Try again.",
  "not-found": "This project no longer exists",
  published: "This project is already published, so it cannot go back to a draft",
  server: "Something went wrong. Try again.",
}

export interface ProjectEditorProps {
  /**
   * Omitted when creating a project
   */
  projectID?: string
  /**
   * Whether the saved project is published. A new project or a draft can be saved as a draft.
   */
  isPublished?: boolean
  initialValues: EditProjectValues
  /**
   * The saved cover image, shown until a new one is picked
   */
  coverImageURL?: string
  /**
   * The saved images of the page's image grids
   */
  media?: MediaLookup
  /**
   * The project's saved like count, shown in preview mode. Omitted when creating a project.
   */
  likeCount?: number
  /**
   * The signed-in member, shown as the author in preview mode
   */
  author: ProjectAuthor
}

const BLOCK_ERROR_PATH = /^pageContent\[(\d+)\]/
const IMAGE_TITLE_ERROR_PATH = /^imageTitles\.(\w+)$/

/**
 * The index of the first block with an error, if any. An image title's error is on its grid.
 */
const firstBlockWithError = (fieldErrors: Record<string, string>, blocks: BlockValue[]) => {
  const indexes = Object.keys(fieldErrors).flatMap((path) => {
    const match = BLOCK_ERROR_PATH.exec(path)
    if (match) return [Number(match[1])]
    const mediaID = IMAGE_TITLE_ERROR_PATH.exec(path)?.[1]
    if (!mediaID) return []
    const index = blocks.findIndex(
      (block) => block.blockType === Slugs.Blocks.IMAGE_GRID && block.images.includes(mediaID),
    )
    return index === -1 ? [] : [index]
  })
  return indexes.length > 0 ? Math.min(...indexes) : undefined
}

/**
 * The project editor. Next.js keeps a page mounted but hidden after you leave it, and shows it
 * again on return. So the editor starts fresh once you leave it by discarding, or it would show the
 * discarded changes. The create page also starts fresh after a save, or it would show the project
 * just saved, and its next save would update that project.
 */
export const ProjectEditor = (props: ProjectEditorProps) => {
  const [editorKey, setEditorKey] = useState(0)
  const resetOnHide = useRef(false)
  // A layout effect's cleanup runs as Next.js hides the page, so the reset is never seen
  useLayoutEffect(
    () => () => {
      if (!resetOnHide.current) return
      resetOnHide.current = false
      setEditorKey((key) => key + 1)
    },
    [],
  )
  const reset = () => {
    resetOnHide.current = true
  }

  return (
    <ProjectEditorForm
      {...props}
      key={editorKey}
      onDiscard={reset}
      // The edit page keeps its state, as it holds the project as saved
      onSaved={props.projectID ? undefined : reset}
    />
  )
}

const ProjectEditorForm = ({
  projectID,
  isPublished = false,
  initialValues,
  coverImageURL,
  media: initialMedia,
  likeCount = 0,
  author,
  onDiscard,
  onSaved,
}: ProjectEditorProps & {
  /**
   * Called when the changes are discarded, before leaving the page
   */
  onDiscard?: () => void
  /**
   * Called after a successful save, before leaving the page
   */
  onSaved?: () => void
}) => {
  const router = useRouter()
  // Set by the first save on create, so a second save before the redirect updates that project
  const savedID = useRef(projectID)
  // Only this block mounts an editor
  const [activeKey, setActiveKey] = useState<string | null>(null)
  // In state, as TanStack clears a form-level error on the next change
  const [saveError, setSaveError] = useState<{ message: string; key: number }>()
  const [media, setMedia] = useState(initialMedia ?? {})
  // Merged, so fresh server images do not drop the images uploaded since
  const [lastInitialMedia, setLastInitialMedia] = useState(initialMedia)
  if (initialMedia !== lastInitialMedia) {
    setLastInitialMedia(initialMedia)
    setMedia((current) => ({ ...current, ...initialMedia }))
  }
  // Its titles let a save send only the titles changed since the last save
  const [savedValues, setSavedValues] = useState(initialValues)
  // Fresh server values replace the saved values, so TanStack resets an untouched form to them
  const [lastInitialValues, setLastInitialValues] = useState(initialValues)
  if (initialValues !== lastInitialValues) {
    setLastInitialValues(initialValues)
    setSavedValues(initialValues)
  }
  const [mode, setMode] = useState<EditorMode>("edit")
  const modeTabsID = useId()
  const [reorderKey, setReorderKey] = useState<string | null>(null)
  // A transition keeps the blocks on screen while the reorder code loads
  const [, startModeTransition] = useTransition()

  const changeMode = (next: EditorMode, key: string | null = null) => {
    if (next === mode) return
    if (next === "edit") return setMode(next)
    // Blur first, so a text field flushes its debounced value before it hides
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    setActiveKey(null)
    if (next === "reorder") preloadReorderList()
    startModeTransition(() => {
      setReorderKey(key)
      setMode(next)
    })
  }

  const showBlock = (index: number) => {
    const key = form.state.values.pageContent[index]?._key
    if (!key) return
    setMode("edit")
    setActiveKey(key)
    // Instant: a smooth scroll aims at the sizes that idle blocks guess before they render
    requestAnimationFrame(() =>
      document
        .getElementById(blockElementID(key))
        ?.scrollIntoView({ block: "center", behavior: "instant" }),
    )
  }

  const save = async (value: EditProjectValues, { publish }: ProjectSubmitMeta) => {
    // Indexes of the blocks to save. Empty blocks are skipped, not errors.
    const kept = value.pageContent.flatMap((block, index) => (isEmptyBlock(block) ? [] : [index]))
    const pageContent = kept.map((index) => value.pageContent[index])
    const result = await saveProject(
      toSaveInput({ ...value, pageContent }, savedID.current, savedValues.imageTitles),
      { publish },
    )
    if (!result.ok) {
      // Back to editor indexes, as the server counts only the saved blocks
      const fields = Object.fromEntries(
        Object.entries(result.fieldErrors ?? {}).map(([path, message]) => [
          path.replace(BLOCK_ERROR_PATH, (_, index) => `pageContent[${kept[Number(index)]}]`),
          message,
        ]),
      )
      const fieldCount = Object.keys(fields).length
      const message = `${SAVE_ERROR_MESSAGES[result.error]}${fieldCount ? ` (${fieldCount})` : ""}`
      setSaveError((last) => ({ message, key: (last?.key ?? 0) + 1 }))
      setSaveErrors(form, fields)
      // A save from preview shows the editor, so the highlighted fields are visible
      setMode("edit")
      const index = firstBlockWithError(fields, value.pageContent)
      if (index !== undefined) showBlock(index)
      return
    }
    setSaveError(undefined)
    savedID.current = result.id
    // The saved values become the defaults, so an undo back to them does not warn. The option
    // must follow, as TanStack resets the form when the option differs from its defaults.
    setSavedValues(value)
    form.reset(value)
    onSaved?.()
    if (publish) {
      toast.success({ description: "Saved" })
      router.push(Routes.PROJECTS.ID(result.id))
      return
    }
    toast.success({
      description: "Draft saved",
      action: (
        <Link
          className="paragraph-sm font-medium text-gray-900 underline"
          href={Routes.PROFILE.DRAFTS(author.username)}
        >
          View drafts
        </Link>
      ),
    })
    // A draft has no public page, so keep editing it. A new one moves to its edit URL, so a reload
    // opens the draft rather than a blank project.
    if (!projectID) router.replace(Routes.PROJECTS.EDIT(result.id))
  }

  const form = useAppForm({
    ...projectFormOptions,
    defaultValues: savedValues,
    // A failed save's errors make the form invalid, which would disable the button
    canSubmitWhenInvalid: true,
    onSubmit: ({ value, meta }) => save(value, meta),
  })

  // Most edits open a text block, and reorder mode is slow to load on first open, so load both
  // once the page is idle.
  useEffect(() => {
    const preload = () => {
      preloadRichTextEditor()
      preloadReorderList()
    }
    if (!("requestIdleCallback" in window)) return preload()
    const id = requestIdleCallback(preload)
    return () => cancelIdleCallback(id)
  }, [])

  // Not `isDirty`, as it stays true after an undo
  const hasUnsavedChanges = useSelector(form.store, (state) => !state.isDefaultValue)

  return (
    // Cancels most of the page's top padding on phones, where the toolbar needs the room
    <form
      className="flex w-full flex-col gap-4 max-sm:-mt-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        // The last save's errors make the form invalid, so TanStack would skip this save.
        // The summary stays until the result, so it does not flash.
        setSaveErrors(form)
        // A published project only publishes. Otherwise only Submit Project does: Enter, which
        // clicks the first button, and a submit with no button both save a draft.
        const submitter = (event.nativeEvent as SubmitEvent).submitter
        const publish =
          isPublished || (submitter instanceof HTMLButtonElement && submitter.value === "publish")
        void submitForm(form, { publish } satisfies ProjectSubmitMeta)
      }}
    >
      <form.AppForm>
        <ProjectEditorToolbar
          form={form}
          isPublished={isPublished}
          mode={mode}
          modeTabsID={modeTabsID}
          onDiscard={onDiscard}
          onModeChange={changeMode}
          projectID={projectID}
        />
        {saveError && <SaveErrorSummary error={saveError.message} key={saveError.key} />}
        <div {...getTabPanelProps(modeTabsID, mode)}>
          {mode === "preview" && (
            <ProjectPreview author={author} form={form} likeCount={likeCount} media={media} />
          )}
          <Activity mode={mode === "preview" ? "hidden" : "visible"}>
            <div className="flex flex-col gap-12 md:gap-15">
              <ProjectHeaderEditor coverImageURL={coverImageURL} form={form} />
              <BlockList
                activeKey={activeKey}
                form={form}
                media={media}
                onActiveKeyChange={setActiveKey}
                onReorder={(key) => changeMode("reorder", key)}
                onUpload={(image) => setMedia((current) => ({ ...current, [image.id]: image }))}
                reordering={mode === "reorder"}
                reorderKey={reorderKey}
              />
              <Activity mode={mode === "reorder" ? "hidden" : "visible"}>
                <ProjectLinksEditor form={form} />
              </Activity>
            </div>
          </Activity>
        </div>
        <UnsavedChangesGuard hasUnsavedChanges={hasUnsavedChanges} />
      </form.AppForm>
    </form>
  )
}
