import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { DonateButton } from "@/components/molecules/DonateButton";

const meta: Meta<typeof DonateButton> = {
  title: "Molecules/DonateButton",
  component: DonateButton,
  parameters: {
    layout: "centered",
  },
  decorators: [
    (Story) => (
      <div className="rounded-2xl bg-green-600 p-8 dark:bg-green-800">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof DonateButton> = {};
