import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { fn } from "storybook/test";
import { DialogHeader } from "@/components/molecules/DialogHeader";

const meta: Meta<typeof DialogHeader> = {
  title: "Molecules/DialogHeader",
  component: DialogHeader,
  parameters: {
    layout: "centered",
  },
  args: {
    title: "Cigarette vending machine",
    onClose: fn(),
  },
  decorators: [
    (Story) => (
      <div className="w-96 rounded-2xl bg-white p-6 dark:bg-slate-900">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof DialogHeader> = {};

export const WithoutCloseButton: StoryObj<typeof DialogHeader> = {
  args: {
    onClose: undefined,
  },
};

export const CloseButtonOnly: StoryObj<typeof DialogHeader> = {
  args: {
    title: undefined,
  },
};
