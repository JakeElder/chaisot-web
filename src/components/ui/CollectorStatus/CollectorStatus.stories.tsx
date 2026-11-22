import type { Meta, StoryObj } from "@storybook/react-vite";

import { CollectorStatus } from "./CollectorStatus";

const meta = {
  title: "Components/CollectorStatus",
  component: CollectorStatus,
  args: {
    status: "sent",
  },
  argTypes: {
    status: {
      control: "select",
      options: [
        "idle",
        "loading",
        "sending",
        "resending",
        "sent",
        "delivered",
        "checking",
        "incorrect",
        "locked",
        "verified",
        "failed",
      ],
    },
  },
} satisfies Meta<typeof CollectorStatus>;

type Story = StoryObj<typeof CollectorStatus>;

export const Default: Story = {};

export default meta;
