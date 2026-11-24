import type { Meta, StoryObj } from "@storybook/react-vite";

import { localeOptions } from "../../../lib/i18n/locale-options";
import { LanguageSelector } from "./LanguageSelector";

const meta: Meta<typeof LanguageSelector> = {
  title: "Components/LanguageSelector",
  component: LanguageSelector,
};

type Story = StoryObj<typeof LanguageSelector>;

export const Default: Story = {
  render: () => (
    <div style={{ padding: 40 }}>
      <LanguageSelector locale="en" options={localeOptions} />
    </div>
  ),
};

export const ThaiSelected: Story = {
  render: () => (
    <div style={{ padding: 40 }}>
      <LanguageSelector locale="th" options={localeOptions} />
    </div>
  ),
};

export default meta;
