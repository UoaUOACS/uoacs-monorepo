import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mockProject, mockProjectCoverImage } from "@/features/project/mocks/Project.mock"
import type { Project } from "@/payload/payload-types"
import { FeaturedProjectsCarousel } from "./FeaturedProjectsCarousel"
import { FeaturedProjectsSkeleton } from "./FeaturedProjectsSkeleton"

/** Three projects with distinct placeholder covers, newest first like the real query */
const mockFeaturedProjects = ["Aurora Dashboard", "Campus Maps", "Study Buddy"].map(
  (name, index) =>
    ({
      ...mockProject,
      id: String(index + 1),
      name,
      coverImage: {
        ...mockProjectCoverImage,
        id: `cover-${index + 1}`,
        alt: name,
        url: `https://placehold.co/1200x840?text=${encodeURIComponent(name)}`,
      },
    }) satisfies Omit<Project, "pageContent">,
)

const meta = {
  title: "Components/FeaturedProjects",
  component: FeaturedProjectsCarousel,
  parameters: {
    layout: "fullscreen",
    // The slides link to project pages through next/link
    nextjs: { appDirectory: true },
  },
  args: {
    projects: mockFeaturedProjects,
  },
  argTypes: {
    projects: { control: false },
  },
  decorators: [
    (Story) => (
      // The page's container, so the full-bleed track and edge fades line up like production
      <div className="mx-auto flex w-full max-w-[1480px] flex-col px-4 md:px-12 lg:px-20">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof FeaturedProjectsCarousel>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const TwoProjects: Story = {
  name: "Two projects",
  args: { projects: mockFeaturedProjects.slice(0, 2) },
}

export const Loading: Story = {
  render: () => <FeaturedProjectsSkeleton />,
}
