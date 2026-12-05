import { projectFormOptions } from "@/features/project/editor/projectForm.options"
import { PROJECT_LINK_MAX_LENGTH } from "@/features/project/project.constants"
import { withForm } from "@/lib/form/useAppForm"
import { LinkField } from "./LinkField"

export const ProjectLinksEditor = withForm({
  ...projectFormOptions,
  render: ({ form }) => (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-mono text-sm font-medium text-gray-700">Links</legend>
      <p className="paragraph-xs -mt-2 text-gray-400">
        Up to {PROJECT_LINK_MAX_LENGTH} characters each
      </p>
      <form.AppField name="github">
        {() => <LinkField label="GitHub repo" placeholder="https://github.com/owner/repo" />}
      </form.AppField>
      <form.AppField name="website">
        {() => <LinkField label="Website" placeholder="https://your-project.com" />}
      </form.AppField>
    </fieldset>
  ),
})
