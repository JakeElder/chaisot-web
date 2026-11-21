import type { Meta, StoryObj } from "@storybook/react-vite";

import { Root } from "./BgLab";

const meta: Meta<typeof Root> = {
  title: "Components/BgLab",
  component: Root,
};

type Story = StoryObj<typeof Root>;

export const Default: Story = {
  render: () => <Root />,
};

export default meta;
