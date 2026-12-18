import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { GripIcon } from "./GripIcon"

const meta: Meta<typeof GripIcon> = {
  title: "Primitive Components/Icons/Grip Icon",
  component: GripIcon,
  args: {
    className: "size-5",
  },
  argTypes: {
    className: { control: "text" },
  },
}

export default meta
type StoryObject = StoryObj<typeof GripIcon>

export const Default: StoryObject = {}
