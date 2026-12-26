import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ProjectSort } from "@/features/project/types/enums"
import { ProjectSortDropdown } from "./ProjectSortDropdown"

const meta = {
  title: "Components/ProjectSortDropdown",
  component: ProjectSortDropdown,
  parameters: {
    layout: "centered",
  },
  args: {
    sort: ProjectSort.POPULAR,
    getSortHref: (sort: ProjectSort) => `?sort=${sort}`,
  },
  argTypes: {
    sort: { control: "select", options: Object.values(ProjectSort) },
    getSortHref: { control: false },
  },
  decorators: [
    (Story) => (
      <div style={{ height: 200 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProjectSortDropdown>

export default meta
type Story = StoryObj<typeof meta>

export const Popular: Story = {}

export const Recent: Story = {
  name: "Recent",
  args: { sort: ProjectSort.RECENT },
}

export const AToZ: Story = {
  name: "A-Z",
  args: { sort: ProjectSort.A_TO_Z },
}

export const ZToA: Story = {
  name: "Z-A",
  args: { sort: ProjectSort.Z_TO_A },
}

export const Awards: Story = {
  args: { sort: ProjectSort.AWARDS },
}

export const Hackathons: Story = {
  args: { sort: ProjectSort.HACKATHONS },
}
