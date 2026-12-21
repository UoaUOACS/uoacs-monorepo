import { ExclamationCircleIcon } from "@heroicons/react/24/outline"

/**
 * The last failed save's summary, under the toolbar so it never takes the mode tabs' room
 */
export const SaveErrorSummary = ({ error }: { error: string }) => (
  <div
    className="flex items-center gap-3 rounded border border-red-200 bg-red-50 p-4 text-red-700"
    role="alert"
  >
    <ExclamationCircleIcon aria-hidden className="size-6 shrink-0" />
    <p className="font-inter font-semibold">{error}</p>
  </div>
)
