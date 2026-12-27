import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ProjectSort } from "@/features/project/types/enums"
import { DiscoverControlsSkeleton } from "./DiscoverControlsSkeleton"
import { DiscoverControlsView } from "./DiscoverControlsView"

const meta = {
  title: "Components/DiscoverControls",
  component: DiscoverControlsView,
  parameters: { layout: "padded", nextjs: { appDirectory: true } },
  args: { q: "", tags: [], sort: ProjectSort.POPULAR },
  argTypes: {
    sort: { control: "select", options: Object.values(ProjectSort) },
    tags: { control: false },
  },
  decorators: [
    (Story) => (
      <div className="min-h-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof DiscoverControlsView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** A search, tags and a filter, all kept in the URL. */
export const Filtered: Story = {
  args: { q: "playground", tags: ["Web App", "Next.js"], sort: ProjectSort.AWARDS },
}

export const Loading: Story = {
  render: () => <DiscoverControlsSkeleton />,
}
