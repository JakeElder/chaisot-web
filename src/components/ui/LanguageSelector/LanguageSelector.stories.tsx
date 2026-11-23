import type { Meta, StoryObj } from "@storybook/react-vite";

import { LanguageSelector } from "./LanguageSelector";

const meta: Meta<typeof LanguageSelector> = {
  title: "Components/LanguageSelector",
  component: LanguageSelector,
};

type Story = StoryObj<typeof LanguageSelector>;

export const Default: Story = {
  render: (args) => (
    <div style={{ padding: 40 }}>
      <LanguageSelector {...args} />
    </div>
  ),
};

export const ThaiSelected: Story = {
  args: {
    defaultLanguage: "th",
  },
  render: Default.render,
};

export default meta;
