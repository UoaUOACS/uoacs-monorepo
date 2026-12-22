import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import { mockProject, mockProjectNoImage } from "@/features/project/mocks/Project.mock"
import { PROJECTS_PER_PAGE } from "@/features/project/project.constants"
import { ProjectSort } from "@/features/project/types/enums"
import type { Project } from "@/payload/payload-types"
import { DiscoverProjectsSkeleton } from "./DiscoverProjectsSkeleton"
import { DiscoverProjectsView } from "./DiscoverProjectsView"

const mockProjects: Project[] = Array.from({ length: PROJECTS_PER_PAGE }, (_, i) => ({
  ...(i % 4 === 3 ? mockProjectNoImage : mockProject),
  id: String(i + 1),
  name: `Project ${i + 1}`,
  likeCount: 0,
}))

const meta = {
  title: "Components/DiscoverProjects",
  component: DiscoverProjectsView,
  parameters: {
    layout: "padded",
  },
  args: {
    q: "",
    tags: [],
    sort: ProjectSort.POPULAR,
    page: 1,
    totalPages: 12,
    projects: mockProjects,
  },
  argTypes: {
    sort: { control: "select", options: Object.values(ProjectSort) },
    projects: { control: false },
    members: { control: false },
    tags: { control: false },
  },
} satisfies Meta<typeof DiscoverProjectsView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const MiddlePage: Story = {
  args: { page: 6, sort: ProjectSort.A_TO_Z },
}

export const SinglePage: Story = {
  name: "Single page (no pagination)",
  args: { projects: mockProjects.slice(0, 4), totalPages: 1 },
}

/** No projects at all, with nothing filtering them. */
export const Empty: Story = {
  args: { projects: [], totalPages: 0 },
}

/** Search text shows a heading and the matching users above the projects. */
export const Searching: Story = {
  args: {
    q: "project",
    members: mockMemberSummaries.slice(0, 3),
    projects: mockProjects.slice(0, 5),
    totalPages: 1,
  },
}

export const FilteredByTags: Story = {
  name: "Filtered by tags",
  args: { tags: ["Web App", "Next.js"], projects: mockProjects.slice(0, 2), totalPages: 1 },
}

/** With a search, tags or the Awards or Hackathons filter, no projects means none matched. */
export const NoMatches: Story = {
  name: "No matches",
  args: { q: "zzz", projects: [], totalPages: 0 },
}

export const Loading: Story = {
  render: () => <DiscoverProjectsSkeleton />,
}
