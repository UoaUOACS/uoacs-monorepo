import { projectFormOptions } from "@/features/project/editor/projectForm.options"
import { withForm } from "@/lib/form/useAppForm"
import { LinkField } from "./LinkField"

export const ProjectLinksEditor = withForm({
  ...projectFormOptions,
  render: ({ form }) => (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-mono text-sm font-medium text-gray-700">Links</legend>
      <form.AppField name="github">
        {() => <LinkField label="GitHub repo" placeholder="https://github.com/owner/repo" />}
      </form.AppField>
      <form.AppField name="website">
        {() => <LinkField label="Website" placeholder="https://your-project.com" />}
      </form.AppField>
    </fieldset>
  ),
})
