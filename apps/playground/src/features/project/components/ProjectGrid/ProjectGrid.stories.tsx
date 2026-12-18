import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mockProject, mockProjectNoImage } from "@/features/project/mocks/Project.mock"
import type { Project } from "@/payload/payload-types"
import { ProjectGrid } from "./ProjectGrid"

const mockProjects: Project[] = [
  { ...mockProject, id: "1", awardType: "Best Design" },
  { ...mockProject, id: "2", name: "Committee Portal", likeCount: 23 },
  { ...mockProjectNoImage, id: "3", name: "Events Hub", likeCount: 31415 },
  { ...mockProject, id: "4", name: "Sponsorship Tracker", likeCount: 10000 },
  { ...mockProject, id: "5", name: "Alumni Directory", likeCount: 0 },
]

const meta = {
  title: "Components/ProjectGrid",
  component: ProjectGrid,
  parameters: {
    layout: "fullscreen",
  },
} satisfies Meta<typeof ProjectGrid>

export default meta
type Story = StoryObj<typeof meta>

export const ThreeAcross: Story = {
  args: {
    projects: mockProjects,
  },
}

export const WithLikedProjects: Story = {
  name: "With liked projects",
  args: {
    projects: mockProjects,
    likedIDs: Promise.resolve(["1", "3"]),
  },
}

export const SingleProject: Story = {
  args: {
    projects: [mockProjects[0]],
  },
}

export const Empty: Story = {
  name: "Empty tab (no projects)",
  args: {
    projects: [],
  },
}
