import { LightBulbIcon } from "@heroicons/react/24/solid"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { Tooltip } from "./Tooltip"
import { tooltipVariants } from "./Tooltip.variants"

const meta: Meta<typeof Tooltip> = {
  title: "Primitive Components/Tooltip",
  component: Tooltip,
  args: {
    content: "UOACS x DEV Hackathon 2026",
    children: <LightBulbIcon aria-hidden="true" className="size-5 text-gray-900" />,
  },
  argTypes: {
    align: {
      control: { type: "select" },
      options: Object.keys(tooltipVariants.variants.align),
    },
    children: { control: false },
  },
  decorators: [
    (Story) => (
      // Room above for the tooltip, which opens upwards
      <div className="flex justify-center pt-16">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof Tooltip>

export const Default: Story = {}

export const AlignEnd: Story = {
  name: "Aligned to the right edge",
  args: { align: "end" },
}

export const LongContent: Story = {
  name: "Long content wraps",
  args: {
    content: "The University of Auckland Computer Science Society Annual Winter Hackathon 2026",
  },
}

export const RichContent: Story = {
  name: "Icons and different text sizes",
  args: {
    content: (
      <span className="flex items-center gap-2">
        <LightBulbIcon aria-hidden="true" className="size-4" />
        <span className="flex flex-col">
          <span className="text-sm">Best Design</span>
          <span className="text-2xs text-gray-300">UOACS x DEV Hackathon 2026</span>
        </span>
      </span>
    ),
  },
}
