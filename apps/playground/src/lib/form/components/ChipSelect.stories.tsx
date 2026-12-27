import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { projectTags } from "@/features/project/constants/tags.constants"
import { ChipSelect } from "./ChipSelect"

const meta = {
  title: "Form/ChipSelect",
  component: ChipSelect<string>,
  parameters: { layout: "padded" },
  args: {
    label: "Tags",
    addLabel: "Add a tag",
    options: projectTags,
    value: [],
    onChange: fn(),
  },
  argTypes: {
    options: { control: false },
    value: { control: false },
  },
  // Holds the picked values, so adding and removing chips works in the story
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return (
      <div className="h-96 max-w-lg">
        <ChipSelect
          {...args}
          onChange={(next) => {
            setValue(next)
            args.onChange(next)
          }}
          value={value}
        />
      </div>
    )
  },
} satisfies Meta<typeof ChipSelect<string>>

export default meta
type Story = StoryObj<typeof meta>

/** Click the search box to list every tag, or type to filter them, e.g. "re" or "c". */
export const Default: Story = {}

export const WithValues: Story = {
  name: "With values",
  args: { value: ["Web App", "Next.js", "TypeScript"] },
}

export const WithError: Story = {
  name: "With error",
  args: { value: ["Web App"], error: "A project can have 10 tags or fewer" },
}

/** The search box goes once every option is picked. */
export const AllPicked: Story = {
  name: "All picked",
  args: { options: ["React", "Vue", "Svelte"], value: ["React", "Vue", "Svelte"] },
}
