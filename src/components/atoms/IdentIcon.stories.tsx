import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import React from "react";
import { IdentIcon } from "@/components/atoms/IdentIcon";

const meta: Meta<typeof IdentIcon> = {
  title: "Atoms/IdentIcon",
  component: IdentIcon,
  parameters: {
    layout: "centered",
  },
  args: {
    value: "4f0c1e8a-6b2d-4c9e-9f7a-2d3b5e8c1a07",
  },
  decorators: [
    (Story) => (
      <div className="h-24 w-24 overflow-hidden rounded-full">
        <Story />
      </div>
    ),
  ],
};

export default meta;

export const Default: StoryObj<typeof IdentIcon> = {};

export const OtherIdentity: StoryObj<typeof IdentIcon> = {
  args: {
    value: "b81d7c3e-0a4f-4e62-8d15-9c7e3f2a6b40",
  },
};
