import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { ProjectLinks } from "./ProjectLinks"

const github = "https://github.com/UoaUOACS/uoacs-monorepo"
const website = "https://uoacs.co.nz/"

const meta = {
  title: "Project/ProjectLinks",
  component: ProjectLinks,
  parameters: { layout: "padded" },
  args: { project: { github, website } },
} satisfies Meta<typeof ProjectLinks>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const GitHubOnly: Story = {
  args: { project: { github } },
}

export const WebsiteOnly: Story = {
  args: { project: { website } },
}
